import { useState, type FormEvent } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import {
  createAdmin,
  createOrganizer,
  getListAdminsQueryKey,
  register,
  useListAdmins,
  UserRole,
  type RegisterRequest,
} from '../../api/generated'
import { getErrorMessage } from '../../api/errors'
import { PageMessage } from '../../components/PageMessage'
import { AdminPageHeading } from '../../components/admin/AdminPageHeading'
import { FormError } from '../../components/admin/FormError'

const accountRoleLabels = {
  [UserRole.user]: 'Participant',
  [UserRole.organizer]: 'Organizer',
  [UserRole.admin]: 'Administrator',
}

export function AdminAccounts() {
  const [adding, setAdding] = useState(false)
  const [confirmation, setConfirmation] = useState('')
  const [validation, setValidation] = useState('')
  const queryClient = useQueryClient()
  const admins = useListAdmins()
  const createAccount = useMutation({
    meta: { silent: true },
    gcTime: 0,
    mutationFn: async ({ role, data }: { role: UserRole; data: RegisterRequest }) => {
      if (role === UserRole.admin) await createAdmin(data)
      else if (role === UserRole.organizer) await createOrganizer(data)
      else await register(data)
    },
    onSuccess: (_, { role }) => {
      if (role === UserRole.admin) void queryClient.invalidateQueries({ queryKey: getListAdminsQueryKey() })
      setConfirmation(accountRoleLabels[role] + ' account created.')
      setAdding(false)
    },
  })

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const fields = new FormData(event.currentTarget)
    const role = fields.get('role')
    if (role !== UserRole.user && role !== UserRole.organizer && role !== UserRole.admin) {
      setValidation('Choose an account role.')
      return
    }
    const username = String(fields.get('username')).trim()
    const password = String(fields.get('password'))
    if (username.length < 3 || new TextEncoder().encode(password).length > 72) {
      setValidation('Enter a username of at least 3 characters and a password of at most 72 bytes.')
      return
    }
    setValidation('')
    createAccount.mutate({
      role,
      data: { username, email: String(fields.get('email')).trim(), password },
    })
  }

  function openForm() {
    createAccount.reset()
    setConfirmation('')
    setValidation('')
    setAdding(true)
  }

  return (
    <>
      <AdminPageHeading title="Accounts">
        {!adding && <button className="action action-primary" type="button" onClick={openForm}>Add account</button>}
      </AdminPageHeading>

      {adding && (
        <section className="admin-section" aria-labelledby="add-account-heading">
          <h2 id="add-account-heading">Add account</h2>
          <form className="admin-form" onSubmit={submit}>
            <fieldset disabled={createAccount.isPending}>
              <label>Account role
                <select name="role" defaultValue={UserRole.user}>
                  {Object.entries(accountRoleLabels).map(([role, label]) => (
                    <option key={role} value={role}>{label}</option>
                  ))}
                </select>
              </label>
              <label>Username
                <input name="username" autoComplete="off" required minLength={3} maxLength={50} />
              </label>
              <label>Email
                <input name="email" type="email" autoComplete="off" required maxLength={255} />
              </label>
              <label>Password
                <input name="password" type="password" autoComplete="new-password" required minLength={6} maxLength={72} />
              </label>
              <FormError message={validation || (createAccount.isError ? getErrorMessage(createAccount.error) : undefined)} />
              <div className="admin-actions">
                <button className="action action-primary" type="submit">
                  {createAccount.isPending ? 'Creating…' : 'Create account'}
                </button>
                <button className="action action-outline" type="button" onClick={() => setAdding(false)}>Cancel</button>
              </div>
            </fieldset>
          </form>
        </section>
      )}

      {confirmation && <p className="admin-confirmation" role="status">{confirmation}</p>}
      <section className="admin-section" aria-labelledby="administrator-list">
        <h2 id="administrator-list">Administrators</h2>
        {admins.isPending && <PageMessage>Loading administrators…</PageMessage>}
        {admins.isError && <PageMessage onRetry={() => void admins.refetch()}>We couldn’t load the administrators.</PageMessage>}
        {admins.data?.length === 0 && <PageMessage>No administrators to display.</PageMessage>}
        {admins.data && admins.data.length > 0 && (
          <ul className="admin-records">
            {admins.data.map((admin) => (
              <li key={admin.id} className="admin-record">
                <span className="admin-record-copy">
                  <strong>{admin.username}</strong>
                  <span>{admin.email}</span>
                </span>
                <time className="admin-meta" dateTime={admin.created_at}>{new Date(admin.created_at).toLocaleDateString()}</time>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  )
}

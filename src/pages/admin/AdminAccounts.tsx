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
import { FormError } from '../../components/FormError'
import { accountSchema } from '../../utils/formSchemas'
import { useFormValidation } from '../../utils/useFormValidation'

const accountRoleLabels = {
  [UserRole.user]: 'Participant',
  [UserRole.organizer]: 'Organizer',
  [UserRole.admin]: 'Administrator',
}

export function AdminAccounts() {
  const [adding, setAdding] = useState(false)
  const [confirmation, setConfirmation] = useState('')
  const validation = useFormValidation()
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
    const result = validation.validate(accountSchema, Object.fromEntries(new FormData(event.currentTarget)))
    if (!result.success) return

    const { role, ...data } = result.data
    createAccount.mutate({ role, data })
  }

  function openForm() {
    createAccount.reset()
    setConfirmation('')
    validation.clear()
    setAdding(true)
  }

  const roleField = validation.field('role')
  const username = validation.field('username')
  const email = validation.field('email')
  const password = validation.field('password')

  return (
    <>
      <AdminPageHeading title="Accounts">
        {!adding && <button className="action action-primary" type="button" onClick={openForm}>Add account</button>}
      </AdminPageHeading>

      {adding && (
        <section className="admin-section" aria-labelledby="add-account-heading">
          <h2 id="add-account-heading">Add account</h2>
          <form className="admin-form" noValidate onSubmit={submit}>
            <fieldset disabled={createAccount.isPending}>
              <div className="form-field">
                <label>Account role
                  <select name="role" defaultValue={UserRole.user} {...roleField.input}>
                    {Object.entries(accountRoleLabels).map(([role, label]) => (
                      <option key={role} value={role}>{label}</option>
                    ))}
                  </select>
                </label>
                <FormError {...roleField.error} />
              </div>
              <div className="form-field">
                <label>Username
                  <input name="username" autoComplete="off" required {...username.input} />
                </label>
                <FormError {...username.error} />
              </div>
              <div className="form-field">
                <label>Email
                  <input name="email" type="email" autoComplete="off" required {...email.input} />
                </label>
                <FormError {...email.error} />
              </div>
              <div className="form-field">
                <label>Password
                  <input name="password" type="password" autoComplete="new-password" required {...password.input} />
                </label>
                <FormError {...password.error} />
              </div>
              <FormError message={createAccount.isError ? getErrorMessage(createAccount.error) : undefined} />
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

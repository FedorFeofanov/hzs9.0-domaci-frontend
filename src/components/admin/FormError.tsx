export function FormError({ message }: { message?: string }) {
  return message ? <p className="admin-form-error" role="alert">{message}</p> : null
}

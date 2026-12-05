export function FormError({ id, message }: { id?: string; message?: string }) {
  return message ? <span id={id} className="form-error" role="alert">{message}</span> : null
}

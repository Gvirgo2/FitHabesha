/**
 * Binds a `formData` key to an input: `<Input {...bindField('email')} />`.
 */
export function createFieldBinder(formData, setFormData) {
  return (name) => ({
    value: formData[name],
    onChange: (event) => setFormData({ ...formData, [name]: event.target.value }),
  })
}

/** Sets a `formData` key from non-input controls (option buttons, pickers). */
export function createFieldSetter(formData, setFormData) {
  return (name, value) => setFormData({ ...formData, [name]: value })
}

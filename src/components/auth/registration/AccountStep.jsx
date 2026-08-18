import { Input } from '../../ui/Input'
import { createFieldBinder } from '../../../utils/forms'

export function AccountStep({ formData, setFormData }) {
  const bindField = createFieldBinder(formData, setFormData)

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <Input label="FIRST NAME" placeholder="Alex" {...bindField('firstName')} required />
        <Input label="LAST NAME" placeholder="Asfaw" {...bindField('lastName')} required />
      </div>

      <Input
        label="EMAIL ADDRESS"
        type="email"
        placeholder="alex@gmail.com"
        {...bindField('email')}
        required
      />

      <Input
        label="PHONE NUMBER"
        type="tel"
        placeholder="+251 9 12 10-28-34"
        {...bindField('phone')}
        required
      />

      <div className="grid grid-cols-2 gap-3">
        <Input
          label="PASSWORD"
          type="password"
          placeholder="••••••••"
          {...bindField('password')}
          required
        />
        <Input
          label="CONFIRM"
          type="password"
          placeholder="••••••••"
          {...bindField('confirmPassword')}
          required
        />
      </div>
    </div>
  )
}

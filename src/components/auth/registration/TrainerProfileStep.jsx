import { Input } from '../../ui/Input'
import { Select } from '../../ui/Select'
import { createFieldBinder } from '../../../utils/forms'

const specialtyOptions = [
  'Strength & Conditioning',
  'HIIT & Cardio',
  'Yoga & Flexibility',
  'CrossFit',
  'Bodybuilding',
  'Nutrition Coaching',
  'Sports Performance',
  'Other',
]

export function TrainerProfileStep({ formData, setFormData }) {
  const bindField = createFieldBinder(formData, setFormData)

  return (
    <div className="space-y-4">
      <Select
        label="SPECIALTY *"
        options={specialtyOptions}
        placeholder="Select your specialty"
        required
        {...bindField('specialty')}
      />

      <div className="grid grid-cols-2 gap-3">
        <Input
          label="YEARS OF EXPERIENCE *"
          type="number"
          min="0"
          placeholder="5"
          {...bindField('yearsOfExperience')}
          required
        />
        <Input
          label="HOURLY RATE (ETB) *"
          type="number"
          min="1"
          placeholder="500"
          {...bindField('hourlyRate')}
          required
        />
      </div>

      <Input
        label="CERTIFICATION *"
        placeholder="e.g. ACE Certified Personal Trainer, ISSA CPT"
        {...bindField('certification')}
        required
      />

      <div>
        <label className="block text-sm font-medium text-foreground mb-2">BIO (OPTIONAL)</label>
        <textarea
          {...bindField('bio')}
          placeholder="Tell members about your training philosophy and experience..."
          rows={4}
          className="w-full rounded-lg border border-border bg-input px-3 py-2.5 text-sm text-foreground placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary/30 resize-none"
        />
      </div>
    </div>
  )
}

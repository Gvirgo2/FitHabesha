import { Input } from '../../ui/Input'
import { OptionButtonGroup, Select } from '../../ui/Select'
import { calculateBMI, getBMICategory } from '../../../utils/health'
import { createFieldBinder, createFieldSetter } from '../../../utils/forms'
import { FITNESS_GOAL_OPTIONS, GENDER_OPTIONS } from '../../../utils/format'

const bloodTypes = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']

export function MemberHealthStep({ formData, setFormData }) {
  const bindField = createFieldBinder(formData, setFormData)
  const setField = createFieldSetter(formData, setFormData)
  const bmi = calculateBMI(formData.weight, formData.height)

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <Input
          label="WEIGHT (KG)"
          type="number"
          placeholder="75"
          {...bindField('weight')}
          required
        />
        <Input
          label="HEIGHT (CM)"
          type="number"
          placeholder="175"
          {...bindField('height')}
          required
        />
      </div>

      {bmi && (
        <div className="bg-primary/10 rounded-lg p-3 border border-primary/20">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-foreground">BMI</span>
            <span className="text-lg font-bold text-primary">{bmi}</span>
          </div>
          <div className="text-xs text-muted mt-1">
            Category: {getBMICategory(parseFloat(bmi))}
          </div>
        </div>
      )}

      <Input
        label="TARGET WEIGHT (KG)"
        type="number"
        placeholder="70"
        {...bindField('targetWeight')}
      />

      <Input label="DATE OF BIRTH" type="date" {...bindField('dateOfBirth')} required />

      <Select label="BLOOD TYPE" options={bloodTypes} {...bindField('bloodType')} />

      <OptionButtonGroup
        label="GENDER"
        options={GENDER_OPTIONS}
        value={formData.gender}
        onSelect={(value) => setField('gender', value)}
        align="center"
      />

      <OptionButtonGroup
        label="PRIMARY FITNESS GOAL"
        options={FITNESS_GOAL_OPTIONS}
        value={formData.fitnessGoal}
        onSelect={(value) => setField('fitnessGoal', value)}
      />

      <Input
        label="DIETARY RESTRICTIONS"
        placeholder="e.g. Gluten-Free, Vegan..."
        {...bindField('dietaryRestrictions')}
      />
    </div>
  )
}

import { describe, expect, it } from 'vitest'
import {
  INITIAL_REGISTRATION_FORM,
  JOIN_AS_OPTIONS,
  REGISTRATION_ROLES,
  REGISTRATION_STEP_IDS,
  getRegistrationRoleConfig,
  getRegistrationStepIds,
  getRegistrationStepLabels,
  validateRegistrationStep,
} from './registrationRoles'

const memberForm = {
  ...INITIAL_REGISTRATION_FORM,
  role: 'member',
  firstName: 'Abebe',
  lastName: 'Bikila',
  email: 'abebe@example.com',
  phone: '0911',
  emergencyContactName: 'Sara',
  emergencyContactPhone: '0922',
  password: 'supersecret',
  confirmPassword: 'supersecret',
  weight: '70',
  height: '175',
  targetWeight: '65',
  dateOfBirth: '1990-05-17',
}

const trainerForm = {
  ...INITIAL_REGISTRATION_FORM,
  role: 'trainer',
  firstName: 'Clara',
  lastName: 'Redman',
  email: 'clara@example.com',
  phone: '0933',
  password: 'supersecret',
  confirmPassword: 'supersecret',
  specialty: 'Strength',
  yearsOfExperience: '5',
  certification: 'NASM',
  hourlyRate: '400',
  bio: 'Coach',
}

describe('JOIN_AS_OPTIONS', () => {
  it('exposes one option per registration role', () => {
    expect(JOIN_AS_OPTIONS.map((option) => option.value)).toEqual(['member', 'trainer'])
    expect(JOIN_AS_OPTIONS[0]).toMatchObject({ label: 'Member', desc: 'Train & track progress' })
  })
})

describe('getRegistrationRoleConfig', () => {
  it('returns the role config or null', () => {
    expect(getRegistrationRoleConfig('trainer')).toBe(REGISTRATION_ROLES.trainer)
    expect(getRegistrationRoleConfig('admin')).toBeNull()
    expect(getRegistrationRoleConfig('')).toBeNull()
  })
})

describe('getRegistrationStepIds / getRegistrationStepLabels', () => {
  it('inserts the role-specific profile step', () => {
    expect(getRegistrationStepIds('member')).toEqual([
      REGISTRATION_STEP_IDS.ACCOUNT,
      REGISTRATION_STEP_IDS.ROLE,
      REGISTRATION_STEP_IDS.MEMBER_HEALTH,
      REGISTRATION_STEP_IDS.CONFIRM,
    ])
    expect(getRegistrationStepIds('trainer')).toContain(REGISTRATION_STEP_IDS.TRAINER_PROFILE)
  })

  it('omits profile steps until a role is chosen', () => {
    expect(getRegistrationStepIds('')).toEqual([
      REGISTRATION_STEP_IDS.ACCOUNT,
      REGISTRATION_STEP_IDS.ROLE,
      REGISTRATION_STEP_IDS.CONFIRM,
    ])
  })

  it('labels every step', () => {
    expect(getRegistrationStepLabels('member')).toEqual([
      'Account ID',
      'Join As',
      'Health Profile',
      'Confirm',
    ])
    expect(getRegistrationStepLabels('trainer')[2]).toBe('Trainer Profile')
  })
})

describe('validateRegistrationStep', () => {
  it('returns empty string for unknown steps', () => {
    expect(validateRegistrationStep('unknown', memberForm)).toBe('')
  })

  describe('account step', () => {
    const step = REGISTRATION_STEP_IDS.ACCOUNT

    it('accepts a complete account form', () => {
      expect(validateRegistrationStep(step, memberForm)).toBe('')
    })

    it('checks passwords before required fields', () => {
      expect(validateRegistrationStep(step, { ...memberForm, confirmPassword: 'other' })).toBe(
        'Passwords do not match.'
      )
      expect(
        validateRegistrationStep(step, { ...memberForm, password: 'short', confirmPassword: 'short' })
      ).toBe('Password must be at least 8 characters.')
    })

    it('requires all account fields', () => {
      expect(validateRegistrationStep(step, { ...memberForm, phone: '' })).toBe(
        'Please fill in all required account fields.'
      )
    })
  })

  describe('role step', () => {
    const step = REGISTRATION_STEP_IDS.ROLE

    it('requires a role', () => {
      expect(validateRegistrationStep(step, { ...memberForm, role: '' })).toBe(
        'Please select how you want to join.'
      )
    })

    it('requires emergency contacts only when the role config asks for them', () => {
      const config = REGISTRATION_ROLES.member
      expect(
        validateRegistrationStep(step, { ...memberForm, emergencyContactName: '' }, config)
      ).toBe('Emergency contact is required for members.')
      expect(
        validateRegistrationStep(step, { ...memberForm, emergencyContactPhone: '' }, config)
      ).toBe('Emergency contact is required for members.')

      expect(
        validateRegistrationStep(
          step,
          { ...trainerForm, emergencyContactName: '' },
          REGISTRATION_ROLES.trainer
        )
      ).toBe('')
      expect(validateRegistrationStep(step, trainerForm)).toBe('')
    })
  })

  describe('member health step', () => {
    const step = REGISTRATION_STEP_IDS.MEMBER_HEALTH

    it('requires weight, height, and date of birth', () => {
      expect(validateRegistrationStep(step, memberForm)).toBe('')
      expect(validateRegistrationStep(step, { ...memberForm, weight: '' })).toBe(
        'Please fill in all required health profile fields.'
      )
      expect(validateRegistrationStep(step, { ...memberForm, dateOfBirth: '' })).toBe(
        'Please fill in all required health profile fields.'
      )
    })
  })

  describe('trainer profile step', () => {
    const step = REGISTRATION_STEP_IDS.TRAINER_PROFILE

    it('requires all professional fields', () => {
      expect(validateRegistrationStep(step, trainerForm)).toBe('')
      expect(validateRegistrationStep(step, { ...trainerForm, certification: '' })).toBe(
        'Please fill in all required trainer profile fields.'
      )
    })

    it('rejects negative experience and non-positive rates', () => {
      expect(validateRegistrationStep(step, { ...trainerForm, yearsOfExperience: '-1' })).toBe(
        'Years of experience must be 0 or greater.'
      )
      expect(validateRegistrationStep(step, { ...trainerForm, hourlyRate: '-5' })).toBe(
        'Hourly rate must be greater than 0.'
      )
    })
  })

  it('re-checks passwords on the confirm step', () => {
    expect(validateRegistrationStep(REGISTRATION_STEP_IDS.CONFIRM, memberForm)).toBe('')
    expect(
      validateRegistrationStep(REGISTRATION_STEP_IDS.CONFIRM, { ...memberForm, confirmPassword: 'x' })
    ).toBe('Passwords do not match.')
  })
})

describe('buildRegisterPayload', () => {
  it('builds the member payload and keeps health metrics local', () => {
    const { data, profileExtra } = REGISTRATION_ROLES.member.buildRegisterPayload(memberForm)

    expect(data).toEqual({
      email: 'abebe@example.com',
      password: 'supersecret',
      first_name: 'Abebe',
      last_name: 'Bikila',
      role: 'member',
      phone: '0911',
      date_of_birth: '1990-05-17',
      gender: 'male',
      fitness_goal: 'general_fitness',
      emergency_contact_name: 'Sara',
      emergency_contact_phone: '0922',
    })
    expect(profileExtra).toEqual({ weight: '70', height: '175', target_weight: '65' })
  })

  it('omits empty optional fields', () => {
    const { data } = REGISTRATION_ROLES.member.buildRegisterPayload({
      ...memberForm,
      bloodType: '',
      dietaryRestrictions: '',
    })

    expect(data).not.toHaveProperty('blood_type')
    expect(data).not.toHaveProperty('dietary_restrictions')
  })

  it('builds the trainer payload with numeric fields', () => {
    const { data, profileExtra } = REGISTRATION_ROLES.trainer.buildRegisterPayload(trainerForm)

    expect(data).toMatchObject({
      role: 'trainer',
      specialty: 'Strength',
      years_of_experience: 5,
      certification: 'NASM',
      hourly_rate: 400,
      bio: 'Coach',
    })
    expect(profileExtra).toEqual({
      specialty: 'Strength',
      years_of_experience: 5,
      certification: 'NASM',
      hourly_rate: 400,
      bio: 'Coach',
    })
  })
})

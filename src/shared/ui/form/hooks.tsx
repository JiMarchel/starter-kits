import { createFormHook, createFormHookContexts } from '@tanstack/react-form'

import { FormCheckbox } from './form-checkbox'
import { FormCurrencyInput } from './form-currency-input'
import { FormDatePicker } from './form-date-picker'
import { FormDropZone } from './form-drop-zone'
import { FormInput } from './form-input'
import { FormInputGroup } from './form-input-group'
import { FormOtp } from './form-otp'
import { FormPhoneInput } from './form-phone-input'
import { FormRadio } from './form-radio'
import { FormSelect } from './form-select'
import { FormTextArea } from './form-text-area'

const { fieldContext, formContext, useFieldContext, useFormContext } =
  createFormHookContexts()

const { useAppForm } = createFormHook({
  fieldComponents: {
    Input: FormInput,
    TextArea: FormTextArea,
    CheckBox: FormCheckbox,
    Select: FormSelect,
    InputGroup: FormInputGroup,
    PhoneInput: FormPhoneInput,
    Radio: FormRadio,
    Otp: FormOtp,
    DropZone: FormDropZone,
    DatePicker: FormDatePicker,
    CurrencyInput: FormCurrencyInput,
  },
  formComponents: {},
  fieldContext,
  formContext,
})

export { useAppForm, useFieldContext, useFormContext }

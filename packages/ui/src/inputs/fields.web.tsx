'use client';

import { SearchIcon } from '../Icon/SearchIcon.web';
import { TextField } from '../TextField/TextField.web';
import {
  createAccountNumberField,
  createAmountField,
  createPhoneField,
  createSearchField,
} from './fields.shared';

export const PhoneField = /*#__PURE__*/ createPhoneField(TextField);

export const AmountField = /*#__PURE__*/ createAmountField(TextField);

export const AccountNumberField = /*#__PURE__*/ createAccountNumberField(TextField);

export const SearchField = /*#__PURE__*/ createSearchField(TextField, SearchIcon);

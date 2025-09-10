import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import CurrencyComponents from './components/currency/CurrencyComponents';

// Test that the components can be imported without errors
test('Currency components can be imported', () => {
  const { CurrencyDisplay, CurrencyConverter, DailyChanges, ExchangeRateDisplay, TranslationComponent } = CurrencyComponents;
  
  expect(CurrencyDisplay).toBeDefined();
  expect(CurrencyConverter).toBeDefined();
  expect(DailyChanges).toBeDefined();
  expect(ExchangeRateDisplay).toBeDefined();
  expect(TranslationComponent).toBeDefined();
});

// Test that the default export works
test('Currency components default export works', () => {
  expect(CurrencyComponents).toBeDefined();
  expect(CurrencyComponents.CurrencyDisplay).toBeDefined();
  expect(CurrencyComponents.CurrencyConverter).toBeDefined();
  expect(CurrencyComponents.DailyChanges).toBeDefined();
  expect(CurrencyComponents.ExchangeRateDisplay).toBeDefined();
  expect(CurrencyComponents.TranslationComponent).toBeDefined();
});
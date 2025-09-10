# Bugs and Fixes Documentation

This document outlines all the bugs, logic errors, and issues identified in the TCG Platform from login through the auction workflow.

## Critical Issues (High Priority)

### Issue 1: Missing Auction Models in Backend
**Location**: Backend models.py
**Problem**: The backend is missing proper Auction and Bid models. The auctions.py file uses mock storage instead of database models.
**Impact**: No persistent auction data, all data is lost on server restart
**Fix**: Implement proper Auction and Bid models in models.py with proper relationships to User and Card models.

### Issue 2: Inconsistent API Response Handling in AuctionDetailPage
**Location**: src/pages/AuctionDetailPage.tsx (lines 52-63)
**Problem**: The watchMutation function returns inconsistent structures which can cause issues with onSuccess handler.
**Impact**: UI state may not update correctly when watching/unwatching auctions
**Fix**: Ensure consistent return structure from both watch and unwatch API calls.

### Issue 3: Reserve Price Validation Logic Error
**Location**: src/pages/CreateAuctionPage.tsx (lines 85-90)
**Problem**: The reserve price validation logic has a complex condition that's hard to read and may not work correctly in all cases.
**Impact**: Users might be able to create auctions with invalid reserve prices
**Fix**: Simplify the validation logic for better readability and reliability.

## Medium Priority Issues

### Issue 4: Inefficient Time Formatting
**Location**: src/pages/AuctionPage.tsx (lines 230-235)
**Problem**: formatTimeRemaining called three times in a single render for time display, bids count, and reserve status.
**Impact**: Performance degradation due to unnecessary repeated calculations
**Fix**: Call function once and store result in a variable.

### Issue 5: Missing Error Handling in Auction Creation
**Location**: src/pages/CreateAuctionPage.tsx (lines 75-83)
**Problem**: The handleSubmit function doesn't properly handle API errors from auction creation.
**Impact**: Users won't see error messages if auction creation fails
**Fix**: Add proper error handling with user feedback.

### Issue 6: Bid Validation Logic Issue
**Location**: src/pages/AuctionDetailPage.tsx (lines 125-135)
**Problem**: The bid validation logic doesn't account for currency formatting properly.
**Impact**: Users might see confusing error messages about minimum bids
**Fix**: Format currency values consistently in validation messages.

## Low Priority Issues

### Issue 7: Redundant State Updates
**Location**: src/pages/AuctionDetailPage.tsx (lines 175-180)
**Problem**: The useEffect for checking if user is watching calls setIsWatching on every render when auction.watchers changes.
**Impact**: Unnecessary re-renders and potential performance issues
**Fix**: Memoize the watching status calculation.

### Issue 8: Incomplete Auction Status Handling
**Location**: src/pages/AuctionDetailPage.tsx (lines 140-155)
**Problem**: The canBid function doesn't check all possible auction statuses that should prevent bidding.
**Impact**: Users might be able to bid on auctions that shouldn't accept bids
**Fix**: Add comprehensive status checking.

### Issue 9: Missing Loading States
**Location**: Multiple auction pages
**Problem**: Several actions lack proper loading states, making the UI feel unresponsive.
**Impact**: Poor user experience during async operations
**Fix**: Add loading indicators for all async operations.

## Authentication Flow Issues

### Issue 10: Login Error Handling
**Location**: src/pages/auth/LoginPage.tsx (lines 20-25)
**Problem**: Generic error message that doesn't distinguish between different types of login failures.
**Impact**: Users can't tell why login failed
**Fix**: Provide specific error messages based on error type.

### Issue 11: Token Management
**Location**: src/stores/authStore.ts (lines 20-25, 45-50)
**Problem**: Token is stored in both localStorage and Zustand store, potential for inconsistency.
**Impact**: Possible authentication issues if tokens get out of sync
**Fix**: Use a single source of truth for authentication tokens.

## Proposed Fixes Implementation Plan

### Phase 1: Critical Issues (Must be fixed before launch)
1. Implement proper Auction and Bid models in backend
2. Fix API response handling in AuctionDetailPage
3. Correct reserve price validation logic

### Phase 2: Medium Priority Issues
1. Optimize time formatting in AuctionPage
2. Add proper error handling to CreateAuctionPage
3. Improve bid validation logic

### Phase 3: Low Priority and UX Improvements
1. Optimize state updates and reduce unnecessary re-renders
2. Enhance auction status handling
3. Add missing loading states
4. Improve authentication error handling
5. Refactor token management
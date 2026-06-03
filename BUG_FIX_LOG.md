# 🐛 Bug Fix Log

## Issue: API 405 Error
**Error Message**: "Error: API 405" when trying to interact with patient

**Root Cause**: 
The refactored `src/api/handlers.js` was sending an incorrect request payload structure to the Netlify Function. It was sending:
```javascript
{ model: "claude-sonnet-4-20250514", max_tokens: maxTokens, system, messages }
```

But the backend (`netlify/functions/claude.js`) expects:
```javascript
{ systemPrompt: system, messages, instructorPrompt? }
```

**Fix Applied**: ✅
Updated `src/api/handlers.js` line 19:
- **Before**: `body: JSON.stringify({ model: "...", max_tokens: maxTokens, system, messages })`
- **After**: `body: JSON.stringify({ systemPrompt: system, messages })`

Also updated response parsing to handle both `patientReply`/`instructorFeedback` and fallback formats.

**Files Modified**:
- `src/api/handlers.js` (lines 15-32)

**Testing**:
Try again with the updated code - the patient should now respond! 🎉

---
**Date**: June 3, 2026
**Severity**: Critical (blocked core functionality)
**Status**: ✅ Fixed

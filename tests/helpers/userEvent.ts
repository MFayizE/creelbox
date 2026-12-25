import {userEvent, type Options, type UserEvent} from '@testing-library/user-event'

// Shared entry point for real keyboard, pointer, and focus interactions in
// renderer tests (M-139). Prefer this over direct `fireEvent.change(...)`
// whenever typing, focus transfer, or keyboard navigation matters.
export function setupUser(options?: Options): UserEvent {
	return userEvent.setup(options)
}

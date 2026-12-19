'use client';

import { useApp } from '@/context/AppContext';
import { EmptyState } from './ui';

// Shows a friendly message instead of a page when no user is selected or the wrong role is signed in.
export default function RoleGate({ roles, children }) {
  const { currentUser } = useApp();
  if (!currentUser) {
    return (
      <EmptyState title="Choose a user to continue">
        This is a pilot, so there is no login yet. Pick a user from the menu at the top right.
      </EmptyState>
    );
  }
  if (!roles.includes(currentUser.role)) {
    return (
      <EmptyState title="This page is for a different role">
        You are signed in as a {currentUser.role}. Switch user to see this page.
      </EmptyState>
    );
  }
  return children;
}

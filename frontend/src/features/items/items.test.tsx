import { fireEvent, screen, waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { db } from '@/mocks';
import { itemId, renderApp } from '@/test/utils';

describe('item listing', () => {
  it('checks the form before sending it', async () => {
    const before = db.items.length;
    const { user } = renderApp('/items/new', 'nadia');
    await user.type(await screen.findByLabelText('Title'), 'TV');
    await user.click(screen.getByRole('button', { name: 'Publish listing' }));
    expect(await screen.findByText('Use at least 3 characters.')).toBeVisible();
    expect(screen.getByText('Describe the item in at least 20 characters.')).toBeVisible();
    expect(screen.getByText('Choose a category.')).toBeVisible();
    expect(screen.getByText('Enter a price per day.')).toBeVisible();
    expect(db.items).toHaveLength(before);
  });

  it('publishes a listing with the chosen visibility', async () => {
    const { user } = renderApp('/items/new', 'nadia');
    await user.type(await screen.findByLabelText('Title'), 'Desk lamp');
    await user.type(screen.getByLabelText('Description'), 'Warm light with three brightness levels.');
    await user.selectOptions(screen.getByLabelText('Category'), await screen.findByRole('option', { name: 'Household Items' }));
    await user.selectOptions(screen.getByLabelText('Condition'), 'Good');
    await user.type(screen.getByLabelText('Price per day, in taka'), '40');
    expect(screen.getByText('A 3-day loan earns you ৳120.')).toBeVisible();
    await user.selectOptions(screen.getByLabelText('Visible to'), 'SELECTED_GROUPS');
    await user.click(screen.getByRole('button', { name: 'Publish listing' }));
    expect(await screen.findByText('Choose at least one department or club.')).toBeVisible();
    await user.click(await screen.findByLabelText('Electrical & Electronic Engineering'));
    await user.click(screen.getByRole('button', { name: 'Publish listing' }));
    expect(await screen.findByRole('heading', { name: 'Desk lamp' })).toBeVisible();
    expect(db.items.find((i) => i.title === 'Desk lamp')).toMatchObject({ status: 'AVAILABLE', visibility: 'SELECTED_GROUPS', pricePerDay: 40, purchasePrice: null });
  });

  it('refuses files that are not photos', async () => {
    const { container } = renderApp('/items/new', 'nadia');
    await screen.findByLabelText('Title');
    const input = container.querySelector('input[type=file]') as HTMLInputElement;
    fireEvent.change(input, { target: { files: [new File(['x'], 'notes.pdf', { type: 'application/pdf' })] } });
    expect(await screen.findByRole('alert')).toHaveTextContent(/JPEG/);
  });

  it('does not open someone else’s listing for editing', async () => {
    renderApp(`/items/${itemId(2)}/edit`, 'nadia');
    await waitFor(() => expect(screen.queryByRole('status')).not.toBeInTheDocument());
    expect(screen.queryByLabelText('Title')).not.toBeInTheDocument();
  });

  it('hides an item from people outside its audience', async () => {
    renderApp(`/items/${itemId(11)}`); // Shared with one department only.
    expect(await screen.findByRole('alert')).toHaveTextContent('isn’t visible to you');
  });
});

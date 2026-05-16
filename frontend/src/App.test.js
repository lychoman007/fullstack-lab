import { render, screen } from '@testing-library/react';
import App from './App';

test('renders application heading and backend message', async () => {
  global.fetch = jest.fn(() =>
    Promise.resolve({
      json: () => Promise.resolve({ message: 'Backend Connected Successfully!' }),
    })
  );

  render(<App />);

  expect(screen.getByText(/fullstack lab/i)).toBeInTheDocument();
  expect(await screen.findByText(/backend connected successfully/i)).toBeInTheDocument();
});

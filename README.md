# ChatGPT Chatbot Webapp

A modern, responsive web application with a chatbot interface that can communicate with ChatGPT. Built with React, TypeScript, and Vite.

## Features

- 🎨 Modern, beautiful UI with gradient backgrounds and smooth animations
- 📱 Fully responsive design that works on all devices
- 💬 Real-time chat interface with typing indicators
- 🤖 Simulated ChatGPT responses (easily replaceable with real API)
- ⚡ Fast development with Vite
- 🔒 Type-safe with TypeScript

## Screenshots

The app features a clean, modern interface with:
- Gradient header with robot emoji
- User and bot message bubbles with different styling
- Smooth animations and transitions
- Responsive design for mobile and desktop

## Getting Started

### Prerequisites

- Node.js (version 16 or higher)
- npm or yarn

### Installation

1. Clone or download this project
2. Navigate to the project directory:
   ```bash
   cd futurefin2
   ```

3. Install dependencies:
   ```bash
   npm install
   ```

4. Start the development server:
   ```bash
   npm run dev
   ```

5. Open your browser and navigate to `http://localhost:3000`

## Project Structure

```
src/
├── components/          # React components
│   ├── ChatInput.tsx   # Message input component
│   ├── ChatMessage.tsx # Individual message display
│   └── TypingIndicator.tsx # Bot typing animation
├── types.ts            # TypeScript type definitions
├── App.tsx            # Main application component
├── main.tsx           # Application entry point
└── index.css          # Global styles
```

## Customization

### Connecting to Real ChatGPT API

To connect to the actual ChatGPT API, you'll need to:

1. Get an OpenAI API key from [OpenAI's platform](https://platform.openai.com/)
2. Replace the `simulateChatGPTResponse` function in `App.tsx` with a real API call:

```typescript
import OpenAI from 'openai'

const openai = new OpenAI({
  apiKey: process.env.REACT_APP_OPENAI_API_KEY,
})

const getChatGPTResponse = async (userMessage: string): Promise<string> => {
  try {
    const completion = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [
        { role: "user", content: userMessage }
      ],
    })
    
    return completion.choices[0]?.message?.content || "Sorry, I couldn't generate a response."
  } catch (error) {
    console.error('Error calling OpenAI API:', error)
    throw error
  }
}
```

3. Create a `.env` file in your project root:
   ```
   REACT_APP_OPENAI_API_KEY=your_api_key_here
   ```

### Styling

The app uses CSS custom properties and modern CSS features. You can customize:
- Colors in the `:root` section of `index.css`
- Gradients in the header and buttons
- Animations and transitions
- Responsive breakpoints

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

## Technologies Used

- **React 18** - Modern React with hooks
- **TypeScript** - Type-safe JavaScript
- **Vite** - Fast build tool and dev server
- **CSS3** - Modern styling with animations
- **OpenAI API** - For ChatGPT integration (when configured)

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## Contributing

Feel free to submit issues and enhancement requests!

## License

This project is licensed under the MIT License.

## Notes

- This is currently a demo version with simulated responses
- The app is ready for production use once connected to a real ChatGPT API
- All components are fully typed and ready for extension






// 1. Get DOM elements
const form = document.getElementById('chat-form');
const input = document.getElementById('user-input');
const chatBox = document.getElementById('chat-box');

// Reference for the temporary thinking message element
let thinkingMessageElement = null;

/**
 * Creates and appends a new message element to the chat box.
 * @param {('user'|'bot'|'thinking'|'error')} sender - The role/type of the message.
 * @param {string} text - The text content of the message.
 * @returns {HTMLElement} The created message element.
 */
function appendMessage(sender, text) {
  const msg = document.createElement('div');
  msg.classList.add('message', sender);

  // Add prefix for clarity (adjust this based on your CSS)
  let content = text;
  if (sender === 'user') content = `You: ${text}`;
  if (sender === 'bot') content = `Bot: ${text}`;
  if (sender === 'thinking') content = `Bot: ${text}`;
  if (sender === 'error') content = `Error: ${text}`;

  msg.textContent = content;
  chatBox.appendChild(msg);

  // Auto-scroll to the latest message
  chatBox.scrollTop = chatBox.scrollHeight;

  return msg;
}

/**
 * Removes a specific message element from the chat box.
 * @param {HTMLElement} element - The message element to remove.
 */
function removeMessage(element) {
  if (element && chatBox.contains(element)) {
    chatBox.removeChild(element);
  }
}

/**
 * Handles the chat submission, API call, and UI updates.
 * @param {Event} e - The form submission event.
 */
form.addEventListener('submit', async function (e) {
  e.preventDefault(); // Prevent default form submission

  const userMessage = input.value.trim();
  if (!userMessage) return; // Ignore empty messages

  // 1. Add the user's message
  appendMessage('user', userMessage);
  input.value = ''; // Clear input

  // Disable input/button to prevent duplicates
  input.disabled = true;
  form.querySelector('button[type="submit"]').disabled = true;

  // 2. Show a temporary "Thinking" bot message and store its reference
  const thinkingMessageContent = 'Thinking...';
  thinkingMessageElement = appendMessage('thinking', thinkingMessageContent);

  // 3. Send the user's message as a POST request
  const apiUrl = '/api/chat';
  let botResponse = '';
  let success = false;

  try {
    const requestBody = {
      conversation: [
        { "role": "user", "content": userMessage }
      ]
    };

    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(requestBody)
    });

    if (!response.ok) {
      // Handle HTTP error status (e.g., 404, 500)
      throw new Error(`Server returned status: ${response.status}`);
    }

    const data = await response.json();

    // Check for the expected `result` property
    if (data && typeof data.result === 'string' && data.result.trim()) {
      botResponse = data.result.trim();
      success = true;
    } else {
      throw new Error('No valid AI response found in the server data.');
    }

  } catch (error) {
    console.error('Fetch error:', error);

    // 5. If error, determine appropriate message
    if (error.message.includes('No valid AI response')) {
      botResponse = 'Sorry, no response received.';
    } else {
      botResponse = 'Failed to get response from server.';
    }
    success = false;
  }

  // --- Cleanup and Display ---

  // Remove the temporary "Thinking" message
  if (thinkingMessageElement) {
    removeMessage(thinkingMessageElement);
    thinkingMessageElement = null;
  }

  // 4 & 5. Replace/Add the final message
  if (success) {
    appendMessage('bot', botResponse);
  } else {
    // Display the error message with 'error' class
    appendMessage('error', botResponse);
  }

  // Re-enable input and button
  input.disabled = false;
  form.querySelector('button[type="submit"]').disabled = false;
  input.focus(); // Focus back on the input
});

// The existing appendMessage function is now updated and placed above the event listener
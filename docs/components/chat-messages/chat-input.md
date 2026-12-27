# Chat input

The **chat input** is a text field for composing and submitting messages in conversational interfaces.
It supports both AI-assisted interactions and human-to-human chat.

## Usage ---

The chat input enables users to send messages or comments depending on context:

- User chat: Sends real-time messages in a conversation
- AI chat: Submits queries to a system for response
- Commenting: Adds contextual feedback or notes tied to a specific element

![chat input example](images/chat-input.png)

### When to use

- In any interface where users need to communicate or leave feedback.
- When freeform text input is required in chat, messaging, or commenting scenarios.

### Best practices

- Always autofocus the input prompt when the page or chat view is opened.
- Limit input width to 720px for legibility.
- Match placeholder text to context (e.g., “Ask anything”, “Type a message”, “Leave a comment”).
- Disable the send button when input is empty or invalid.
- Add the legal disclaimer when used for AI functions.

## Design ---

### Elements

![Chat input elements](images/chat-input-elements.png)

> 1. Placeholder text, 2. Container, 3. Send button, 4. Actions (optional), 5. Legal disclaimer (only for conversational AI)

### Interaction states

![Chat input interaction states](images/chat-input-states.png)

### Actions

When actions are available, they appear directly below the text area
It is recommended to display up to one action inline; any additional actions should be grouped into a menu.

![Chat input actions](images/chat-input-actions.png)

### Attachments

When supported, attachments appear within the input area as part of the composed message,
allowing users to review and remove them before sending.

If multiple attachments are added, they wrap and stack within the input field.

![Chat input attachments](images/chat-input-attachments.png)

### Overflow behavior

The input field automatically expands as the user types, up to a set maximum height.
Beyond that point, scrolling is enabled within the input.

### Follow-up prompts

Follow-up prompts are suggested next actions displayed as pill buttons above the chat input after an AI response.
They help users continue the conversation without having to formulate the next message from scratch.

- Prompts wrap to multiple lines when labels are long.
- Selecting a prompt inserts its text into the input field so the user can review or edit before sending.
- The prompt list is cleared when the user sends a message.

### Voice input

Voice input lets users dictate messages using an optional button next to the send button.

- Click the button to start or stop dictation.
- Recognized text is inserted into the input field for review before sending.
- An optional waveform indicates active recording.

## Code ---

### Usage

```ts
import { SiChatInputComponent } from '@siemens/element-ng/chat-messages';

@Component({
  imports: [SiChatInputComponent, ...]
})
```

<si-docs-component example="si-chat-messages/si-chat-input"></si-docs-component>

### Follow-up prompts

Pass a `string[]` to `followUpPrompts` to display suggested prompts above the input.
When the user clicks a prompt, `followUpPromptSelected` emits its text. Use the event to insert the
text into the input and clear the prompt list.
Clear the list (set to `[]`) on send and repopulate it after each AI response.

```html
<si-chat-input
  [followUpPrompts]="aiResponse?.followUpPrompts ?? []"
  (followUpPromptSelected)="onFollowUpSelected($event)"
  (send)="onSend($event)"
/>
```

### Voice input

```ts
import { SiVoiceInputComponent } from '@siemens/element-ng/voice-input';
```

Place `si-voice-input` in the `siChatInputEnd` slot.
It uses the browser's
[`SpeechRecognition`](https://developer.mozilla.org/en-US/docs/Web/API/SpeechRecognition) or
[`webkitSpeechRecognition`](https://developer.mozilla.org/en-US/docs/Web/API/Web_Speech_API/Using_the_Web_Speech_API)
API with the browser's default language (override with `lang`), or a custom provider via
`SiVoiceInputProvider`. Use `SiVoiceInputDirective` directly on a custom button when you need
full control over the trigger markup.

Set `waveform` to show activity while recording. Prefer `'simulated'`. By default, `'microphone'`
opens a second stream that may conflict with speech recognition on some devices. Place the component in an
end-aligned container so the button does not move when the waveform appears. For custom triggers,
combine `SiVoiceInputDirective` with `SiVoiceWaveformComponent`.

The microphone waveform shows only measured levels. It stays flat during silence, while waiting
for permission, or when capture or Web Audio metering is unavailable. Speech recognition can
continue independently, so a flat waveform alone cannot tell you whether recording has stopped.

If a custom `SiVoiceInputProvider` records audio with `MediaRecorder`, share the recorder's stream
with the waveform. Bind `null` while permission is pending to avoid a second microphone request:

```html
<si-voice-input waveform="microphone" [microphoneStream]="recorder()?.stream ?? null" />
```

Here `recorder` is a signal holding the current `MediaRecorder`. Reset it to `null` when recognition
ends so the next session does not reuse a stopped stream. The application is responsible for
stopping the stream's tracks. If the microphone disconnects and its track ends, bind a new stream
to resume metering.

<si-docs-component example="si-chat-messages/si-chat-voice-input" height="400"></si-docs-component>

[[ api('SiChatInputComponent') ]]

[[ api('SiVoiceInputComponent') ]]

[[ api('SiVoiceInputDirective') ]]

[[ api('SiVoiceInputProvider') ]]

[[ api('SiVoiceWaveformComponent') ]]

[[ api('SiVoiceMicrophoneLevelDirective') ]]

[[ api_types() ]]

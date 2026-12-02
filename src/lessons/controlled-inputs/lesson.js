import { ControlledInputs } from './demo'
import source from './demo.jsx?raw'

export default {
  id: 'controlled-inputs',
  title: 'Controlled vs uncontrolled inputs',
  category: 'State',
  description: 'Compare an input React drives on every keystroke with one the browser manages.',

  tldr: "A controlled input gets its value from React state (`value` plus `onChange`), so React is the source of truth and can validate or transform every keystroke. An uncontrolled input keeps its value in the DOM (`defaultValue`), and you read it when you need it, with a ref or `FormData`. Use controlled inputs when the UI must react while the user types. Uncontrolled inputs are simpler when you only need the values on submit.",

  predict: {
    question: 'Which input can force everything you type into uppercase as you type?',
    options: ['The controlled input', 'The uncontrolled input'],
    answer: 'The controlled input',
    instruction: 'Type into both inputs. For the uncontrolled one, click “Read the value” to see what React knows.',
    explanation: [
      "Every keystroke in the controlled input goes through `onChange`, where the code uppercases it and limits its length before storing it in state. The input then shows whatever the state says.",
      "The uncontrolled input is managed by the browser. React doesn’t see the value until you read it from the ref, so it can’t change it while you type, and nothing else on the page updates.",
    ],
  },
  Demo: ControlledInputs,

  marvel: {
    emoji: '🤖',
    title: 'J.A.R.V.I.S. vs the Mark I',
    body: [
      "A **controlled** input is a suit run by J.A.R.V.I.S.: every movement Tony makes goes through J.A.R.V.I.S. (your state and `onChange`), which can correct it, block it, or improve it before the suit moves. Total control, at the cost of processing every single move.",
      "An **uncontrolled** input is the Mark I Tony built in the cave: it does its own thing, and Tony checks the readout only when he needs it (a ref or `FormData` on submit). Much less machinery, but no live control.",
    ],
  },

  mentalModel: [
    "**Controlled: React state is the source of truth.** On each keystroke, `onChange` runs, you set state, React re-renders, and the input shows `value`. Because every change passes through your code, you can validate, format, limit length, enable a submit button, or update other UI live.",
    "**Uncontrolled: the DOM is the source of truth.** You set the starting value with `defaultValue` (or `defaultChecked` for checkboxes) and read the current value when you need it, through a ref or `new FormData(form)`. It’s less code with no re-render per keystroke.",
    "**Pick one per input, for its whole life.** If `value` starts as `undefined` and later becomes a string, React warns that an uncontrolled input became controlled. Initialize controlled text inputs with `''`.",
    "**React 19 makes uncontrolled forms first-class.** `<form action={fn}>` calls your function with the form’s `FormData` and resets uncontrolled fields after a successful submit. `ref` is also a normal prop now, so components like this project’s `Input` pass it through without `forwardRef`.",
  ],
  mentalModelDiagram: `
CONTROLLED                               UNCONTROLLED
keystroke                                keystroke
  -> onChange(event)                       -> the browser updates the input
  -> setCodename(transform(value))         (React isn't involved)
  -> React re-renders                    on submit
  -> <input value={codename}>              -> ref.current.value  or  FormData
React state is the source of truth       The DOM is the source of truth`,

  realWorld: [
    {
      title: 'A sign-up form with live validation',
      scenario: "A password strength meter, “username taken” hints, and a submit button that stays disabled until the form is valid all need the value on every keystroke. Use controlled inputs.",
      code: `
const [password, setPassword] = useState('')
const strength = getStrength(password)          // derived on every keystroke

<input
  type="password"
  value={password}
  onChange={event => setPassword(event.target.value)}
/>
<StrengthMeter level={strength} />
<button disabled={strength < 3}>Create account</button>`,
    },
    {
      title: 'A newsletter form with a React 19 action',
      scenario: "A simple form that only needs its values on submit doesn’t need any state. With `action`, React passes `FormData` to your function, and resets the form after it succeeds.",
      code: `
async function subscribe(formData) {
  await api.subscribe(formData.get('email'))
}

<form action={subscribe}>
  <input name="email" type="email" required />
  <button type="submit">Subscribe</button>
</form>`,
      takeaway: 'Submit-only forms are simpler uncontrolled. Give each input a `name` and read it from `FormData`.',
    },
    {
      title: 'Big forms with React Hook Form',
      scenario: "Checkout pages and admin panels can have dozens of fields. Controlled inputs held in one parent re-render the whole form on every keystroke. React Hook Form uses uncontrolled inputs and refs, so typing doesn’t re-render the form, while still supporting validation.",
      code: `
const { register, handleSubmit, formState: { errors } } = useForm()

<form onSubmit={handleSubmit(placeOrder)}>
  <input {...register('cardNumber', { required: true, minLength: 16 })} />
  {errors.cardNumber && <p>Enter a valid card number</p>}
</form>`,
      takeaway: 'Form libraries pick a side for performance reasons. Knowing the trade-off is a strong interview answer.',
    },
  ],

  keyCode: `
// Controlled: value + onChange
const [codename, setCodename] = useState('')

<input
  value={codename}
  onChange={event => setCodename(event.target.value.toUpperCase().slice(0, 12))}
/>

// Uncontrolled: defaultValue + ref, read when needed
const realNameRef = useRef(null)

<input ref={realNameRef} defaultValue="" />

function handleSubmit(event) {
  event.preventDefault()
  console.log(realNameRef.current.value)
}`,
  source,

  pitfalls: [
    {
      mistake: 'Setting `value` without `onChange`.',
      fix: 'The input becomes read-only: the user types and nothing happens, and React warns. Add `onChange`, use `defaultValue` for an uncontrolled input, or add `readOnly` if it really is read-only.',
    },
    {
      mistake: 'Starting a controlled input with `undefined` or `null`, such as `useState()` or data that hasn’t loaded yet.',
      fix: 'The input starts uncontrolled, then becomes controlled, and React warns. Initialize with `\'\'`, or use `value={name ?? \'\'}`.',
    },
    {
      mistake: 'Storing a number input’s value as a number on every keystroke: `setAge(Number(event.target.value))`.',
      fix: 'Partial input such as an empty field or `1.` turns into `0` or `1`, and the cursor jumps. Keep the raw string in state and convert it when you use it.',
    },
    {
      mistake: 'Expecting `defaultValue` to update when the prop changes.',
      fix: 'It only sets the initial value. To reset the input for a new record, give it, or its form, a new `key`.',
    },
  ],

  questions: [
    {
      q: 'What’s the difference between controlled and uncontrolled inputs?',
      a: [
        "A controlled input’s value comes from React state through the `value` prop, and every change goes through `onChange`, so React is the source of truth. An uncontrolled input keeps its own value in the DOM. You give it a `defaultValue` and read it when needed through a ref or `FormData`.",
      ],
      followUps: [
        {
          q: 'Which do you choose?',
          a: "Controlled when the UI must react while the user types: validation, formatting, dependent fields, or enabling buttons. Uncontrolled for simple submit-only forms, file inputs (which are always uncontrolled), large forms where performance matters, or connecting non-React code.",
        },
      ],
    },
    {
      q: 'Why does React warn “A component is changing an uncontrolled input to be controlled”?',
      a: [
        "The input’s `value` was `undefined` or `null` at first, so React treated it as uncontrolled, and later it received a real value. An input should be one or the other for its whole lifetime. Initialize the state to `''`, or use `value={x ?? ''}`.",
      ],
    },
    {
      q: 'How do you read the values of uncontrolled inputs?',
      a: [
        "With a ref (`inputRef.current.value`), or by giving each input a `name` and reading `new FormData(event.currentTarget)` in the submit handler. FormData scales better because you don’t need one ref per field.",
      ],
      followUps: [
        {
          q: 'What changed for forms in React 19?',
          a: "`<form action={fn}>` accepts a function that receives `FormData`, and can be async. `useActionState` tracks the result and pending state, `useFormStatus` lets a submit button know the form is submitting, uncontrolled fields reset after a successful action, and `ref` is a regular prop, so `forwardRef` is no longer needed.",
        },
      ],
    },
    {
      q: 'How would you manage a form with 20 or more fields?',
      a: [
        "For controlled fields, keep one object in state and use a single handler based on the input’s `name`: `setForm(f => ({ ...f, [event.target.name]: event.target.value }))`. Use `useReducer` if the logic gets complex. For large or performance-sensitive forms, React Hook Form (uncontrolled) with a schema validator such as Zod is a common production choice.",
      ],
    },
  ],

  related: ['lifting-state-up', 'derived-state', 'use-reducer'],
}

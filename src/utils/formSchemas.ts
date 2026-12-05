import { z } from 'zod'
import { UserRole } from '../api/generated'

const passwordEncoder = new TextEncoder()
const validPasswordSize = (password: string) => passwordEncoder.encode(password).length <= 72
const passwordSizeMessage = 'Password must be at most 72 bytes.'
const invalidEmailMessage = 'Enter a valid email address.'

const email = z.string({ error: invalidEmailMessage }).trim()
  .max(255, 'Email must be 255 characters or fewer.')
  .pipe(z.email({ pattern: z.regexes.html5Email, error: invalidEmailMessage }))
  .refine((address) => {
    const [local, domain] = address.split('@')
    return local.length <= 64 && local.split('.').every(Boolean) && domain.includes('.')
  }, invalidEmailMessage)

export const loginSchema = z.object({
  email,
  password: z.string({ error: 'Enter your password.' })
    .min(1, 'Enter your password.')
    .refine(validPasswordSize, passwordSizeMessage),
})

export const registerSchema = z.object({
  username: z.string({ error: 'Enter a username.' }).trim()
    .min(3, 'Username must be at least 3 characters.')
    .max(50, 'Username must be 50 characters or fewer.'),
  email,
  password: z.string({ error: 'Enter a password.' })
    .min(6, 'Password must be at least 6 characters.')
    .refine(validPasswordSize, passwordSizeMessage),
})

export const accountSchema = registerSchema.extend({
  role: z.enum(UserRole, { error: 'Choose an account role.' }),
})

export const eventSchema = z.object({
  name: z.string().trim().min(1, 'Enter an event name.')
    .max(255, 'Event name must be 255 characters or fewer.'),
  prize_name: z.string().trim().min(1, 'Enter a reward name.')
    .max(255, 'Reward name must be 255 characters or fewer.'),
  badge_image_base64: z.string(),
  is_finished: z.boolean(),
})

export const newEventSchema = eventSchema.extend({
  badge_image_base64: z.string().min(1, 'Choose a badge image.'),
})

const coordinates = z.object({
  lat: z.number().min(-90).max(90),
  lng: z.number().min(-180).max(180),
}, { error: 'Drop a pin on the map to set the card location.' })

export const cardSchema = z.object({
  coordinates,
  picture_base64: z.string().nullable(),
  fact_text: z.string(),
  question_text: z.string().trim().min(1, 'Enter a question.'),
  options: z.array(z.object({
    text: z.string().trim().min(1, 'Enter an answer.'),
    is_correct: z.boolean(),
  })).min(2, 'Enter at least two answers.').refine(
    (options) => options.filter((option) => option.is_correct).length === 1,
    { path: ['correct'], error: 'Mark one answer as correct.' },
  ),
})

export const imageFileSchema = z.file({ error: 'Choose an image file.' })
  .min(1, 'Choose an image file that is not empty.')
  .refine((file) => file.type.startsWith('image/'), 'Choose an image file.')

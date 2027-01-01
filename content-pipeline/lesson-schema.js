const string = { type: 'string' };
const object = properties => ({ type: 'object', properties, required: Object.keys(properties), additionalProperties: false });
const array = (items, minItems, maxItems) => ({ type: 'array', items, minItems, maxItems });
export const lessonSchema = object({
  title: string,
  language: { type: 'string', enum: ['en'] },
  theory: array(object({ heading: string, text: string }), 1, 4),
  cards: array(object({ front: string, back: string }), 1, 5),
  questions: array(object({
    prompt: string, options: array(string, 3, 3), answer: { type: 'integer', minimum: 0, maximum: 2 },
    hint: string, explanation: string
  }), 3, 3)
});

# Fractions draft notes

The local Qwen2.5-0.5B-Instruct Q4_K_M model generated
`fractions-qwen-draft.json` from `sources/fractions-en.txt` using the
generation script and JSON schema mode. The model was served by llama.cpp.

The generated JSON passed structural validation but contained incorrect answer
indices, false fraction equivalences and unusable revision cards.
`fractions-edited.json` corrects these issues, adds worked explanations and
keeps the source lesson's scope. It is a prototype draft and still needs
independent teacher review before classroom publication.

## Water cycle and shop mathematics

The same local Qwen model generated the two `*-qwen-draft.json` files from
their corresponding original source texts. The water-cycle draft omitted
precipitation and collection and gave a wrong cloud answer. The shop draft
omitted prices from questions and gave an incorrect answer for the final
calculation. The edited files restore the missing concepts and provide
worked, checked answers. Both packs remain drafts pending teacher review.

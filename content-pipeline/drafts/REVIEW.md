# Fractions draft notes

The local Qwen2.5-0.5B-Instruct Q4_K_M model generated
`fractions-qwen-draft.json` from `sources/fractions-en.txt` using the
generation script and JSON schema mode. The model was served by llama.cpp.

The generated JSON passed structural validation but contained incorrect answer
indices, false fraction equivalences and unusable revision cards.
`fractions-edited.json` corrects these issues, adds worked explanations and
keeps the source lesson's scope. It is a prototype draft and still needs
independent teacher review before classroom publication.

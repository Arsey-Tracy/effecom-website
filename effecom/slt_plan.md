# Sign Language Translator Demo Plan

## Goal

Build an honest text-to-Uganda Sign Language (USL) experience with a 3D signing
avatar as the intended output. The current demo is an **interface prototype**:
it accepts text, reports backend/model readiness, and shows where the avatar
will appear. It does not yet translate text or generate signing motion.

## Recommended demo functionality

### Text to 3D signer (interface prototype)

1. Let a user choose a written input language (initially English or Luganda)
   and type a short message.
2. Show Uganda Sign Language (USL) as the target and provide a clear
   text-to-sign action.
3. Check backend/model status and report when translation is unavailable.
   Never display fabricated glosses, signs, or animation as a model result.
4. Show a clearly labelled 3D signer placeholder until a reviewed avatar and
   signing model are connected.
5. Explain that this version demonstrates the workflow, not a working
   translation.

The eventual translation must account for USL grammar and non-manual features;
it must not be a word-for-word replacement of written text with signs.

### Explicitly out of scope for the first demo

- Webcam sign-to-text or live bidirectional translation.
- Claiming that the current prototype translates arbitrary text.
- Presenting a placeholder, pre-recorded sample, or unreviewed animation as
  live model output.
- Uploading or retaining users' camera recordings.

Working text-to-sign generation needs consented written-language/USL examples,
reviewed signing and motion data, a validated model, and substantial review
with Deaf USL users and language experts.

## Suggested technology stack

| Area | Recommendation | Why |
| --- | --- | --- |
| User interface | Existing Next.js App Router, React 19, TypeScript, and Tailwind CSS | Matches the current Effecom frontend and the existing dashboard route at `app/(dashboard)/dashboard/slt/page.tsx`. |
| UI components | Existing project components and `lucide-react` icons | Avoids introducing a second design system or unnecessary dependencies. |
| UI prototype | Existing Next.js App Router, React 19, TypeScript, Tailwind CSS, and `lucide-react` | Matches the current Effecom frontend and provides the text-input, readiness, and placeholder-avatar experience. |
| 3D avatar (later phase) | A rigged, reviewed avatar rendered with Three.js/React Three Fiber; create or refine the rig in Blender | The current viewport is only a labelled placeholder. Rendering an optimized avatar is separate from training the sign model. |
| Backend contract | Existing Django REST Framework API at `/api/v1/slt/status/` and `/api/v1/slt/translate/` | Reports model readiness and validates input. Translation currently returns `503 sign_model_unavailable`; no output is invented or stored. |
| Translation and motion models (later phase) | Evaluate a modular written-text-to-USL representation and USL-to-motion pipeline, with model inference hosted in Python | Sunbird supports spoken-language features, not USL translation or avatar motion generation. |
| Training infrastructure | Begin with a small, licensed and reviewed dataset; compare local or managed GPU training/inference only after measuring model size and requirements | Hardware is only part of the constraint; data quality, consent, linguistic review, and evaluation are essential. |

## Frontend structure proposal

- Implement the experience in the existing dashboard SLT page; keep input,
  status, and request feedback in a focused client component.
- Use the backend status/translation contract. Handle a missing model as an
  explicit development state, not as a successful response.
- Label the avatar viewport as a placeholder until real, reviewed motion is
  available; do not imply that it is live 3D signing.
- Keep camera permissions and user media out of this prototype.

## Content and review requirements

- Decide which USL phrases and contexts are in the demo with Deaf USL users,
  interpreters, or qualified language reviewers.
- Have fluent signers review the actual signing, phrasing, regional
  variation, and any accompanying written text. Do not infer signing from
  English glosses.
- Obtain informed consent and documented permission for each signer and
  recording, including the intended audience, hosting, reuse, and takedown
  process. Verify licenses for any third-party media.
- Record review status and source/consent reference with each catalog item;
  only approved entries should be demo-visible.
- Provide alternatives to video (phrase text and context), keyboard-accessible
  controls, and an explanation of limitations.

## Phases

1. **Agree scope and data requirements:** confirm USL, supported written input
   languages, initial use cases, reviewers, licensing, consent, and
   evaluation criteria.
2. **Build the honest interface prototype:** provide text entry, source
   language selection, backend readiness, an explicit unavailable response,
   and a labelled avatar placeholder.
3. **Prepare reviewed training data:** collect and align written sentences,
   USL linguistic representations, and signer motion with informed consent
   and qualified review.
4. **Develop and evaluate models:** test a text-to-USL component and a
   sign-representation-to-avatar-motion component separately; validate quality
   with Deaf USL users before enabling generated output.
5. **Connect the 3D avatar:** render the approved rig and validated motion;
   measure performance on ordinary target devices and move heavy inference to
   a suitable server only if needed.
6. **Validate the demo:** make the model's availability and limitations clear
   to judges and users. Do not describe the prototype as a working translator.

## Demo acceptance criteria

- A visitor can enter text, select English or Luganda, and identify USL as the
  target language.
- The UI displays backend/model readiness and clearly reports that translation
  is unavailable while no model is configured.
- The signing viewport is visibly labelled as a placeholder; no sample or
  fabricated output is presented as generated signing.
- Text is submitted only when the user requests it and is not stored by the
  current SLT backend.
- No webcam is activated, no camera permission is requested, and no user
  media is uploaded or retained.
- When a model is eventually connected, only output validated with Deaf USL
  users and qualified reviewers is presented as signing.

## Existing integration notes

- The dashboard SLT page now provides the text-input and labelled avatar
  placeholder interface.
- The app uses a same-origin Next.js `/api/v1` proxy to Django. Existing backend
  SLT endpoints report status and validate requests; translation currently
  returns `503 sign_model_unavailable`.
- Other backend endpoints provide spoken-language translation, STT, and TTS;
  none of them translate text to sign or generate avatar motion.
- Sunbird credentials remain backend-only. The first demo should not send
  phrase searches or video to Sunbird because it does not provide the required
  USL translation capability.
- The project README notes that video captions are not implemented by the
  backend; captions are not a prerequisite for this phrase-video demo.

## Main risks and decisions to resolve

- **Content validity:** who will approve USL wording and signing before
  recording and release?
- **Media rights and consent:** who may appear in the clips, where may they be
  hosted, and how can consent be withdrawn?
- **Scope clarity:** which short, useful phrase set will make the demo
  meaningful without overstating translation ability?
- **Performance:** how many clips and what file-size target are acceptable for
  mobile data and the intended hosting environment?
- **Future recognition:** what dataset, consent, supported vocabulary, test
  protocol, and accuracy threshold would be required before presenting any
  camera-based feature?

# Purposeful website motion

Current scope: restrained text entrances across the homepage, Platform and Research, plus navigation motion. The user subsequently requested removal of the learning-loop interaction; the Platform diagram remains static.

- Retain the original static Platform diagram, including its mobile version and explanatory caption.
- Introduce individual heading/copy/card blocks with one gentle 380ms, 8px entrance as each approaches the viewport. A 50ms desktop lead separates headings from supporting copy; neighboring cards use at most 100ms delay. Phone blocks enter independently without stagger. Hero headlines and any content already on screen remain immediate. Content works without JavaScript.
- Apply the same treatment to Platform section introductions and Research project copy. Keep the diagram, scientific results, roadmap and article body still. This refinement was approved with ‘yes do a pass.’
- Keep links/buttons text-only with subtle color feedback, and give the Research dropdown a short entrance. Preserve keyboard and Escape behavior. Decorative action and back-link arrows were removed at the user's request.
- Replace the perpetual hero drift with a brief, subtle settling movement that stops. Preserve the existing ribbon artwork and phone composition.

Use existing Astro, CSS, SVG and browser APIs; add no dependency. Respect reduced motion at load and when preferences change. The complete explanation remains available in a still state. Do not animate scientific results, project milestones, or biological binding.

The retained motion is limited to section entrances, interaction feedback, and a finite hero settle. The learning-loop controls, playback code, and animation hooks have been removed at the user’s request.

Implementation choice: work in the current checkout so existing uncommitted content and navigation edits are retained. Verify locally; publishing is outside this request.

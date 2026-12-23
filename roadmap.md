- [x] Update exclusive blade modes and rotor selection.
- [x] Update blade-only HUD and vehicle attitude visualization.
- [x] Test mode rules and verify operator flow.
- [x] Add interactive value simulation for blade, rotor, and vehicle attitude.
- [x] Integrate blade subcontrols into parent frame with clearer icons and selected-mode HUD visualization.
- [x] Verify simulation and selection flows.- [x] Add System and Platform status dropdown menus (white/orange/red) with simulation switches.
- [x] Adapt console to 12" finger-touch screen without moving controls.

- [x] Add internal communication app from INTERNAL COMMUNICATION project at top-right of the header.
- [x] Rail POP camera button: use the same video camera icon as in the POP card.
- [x] Replace bottom white rail icon with stacked Play and Pause buttons.
- [x] Remove blue headphones icon; replace Cog with two-gears icon opening a dropdown with a road-lights toggle.
- [x] Replace blue car icon with blue key-in-ignition icon.
- [x] Rename LR3-Sim to PANDA with a D9 icon; move location/system/platform/comms icons next to the gears menu.
- [x] CLICK TO HIDE toggles the heading gauge; sun/moon toggles day/thermal video; H opens H/M/L quality choices.
- [x] H/M/L sets the map quality badge (H green, M orange, Low red); CLICK TO HIDE also hides speed, gear and RPM.
- [x] Horn (press-and-hold) in the closed intercom bar and in the open menu next to vehicle audio/PA.
- [x] Replace the gears with a lights menu: front, front cylinder, rear, riper lights, plus all on / all off.
- [x] Quiet mode button next to lights: turns off and blocks horn, lights and vehicle PA.
- [x] Quiet mode opens an ON / OFF choice.
- [x] Vehicle audio/PA use the intercom headphones/microphone icons; clearer horn icon that turns blue while held.
- [x] Platform status order; Location menu (satellites + ZUPT timer); ZUPT stop alert replaces battery/payload.
- [x] Three-line menu opens Systems Control Center (empty tabs; Hardware shows running engine and system hours).
- [x] Vehicle menu: Command & Control screen (from Command Center Layers) below the shared top bar; Planning, Database, Video listed as Soon.
- [ ] Mirror intercom changes into the other projects that carry the app (blocked: other projects can only be changed from their own chat).
- [x] Quiet-mode button uses the approved eye-with-slash icon; horn uses a bulb air-horn icon.
- [ ] Mirror the quiet-mode icon into NADAV&IZHAKI (blocked: only editable from its own chat; paste-ready prompt given).
- [x] Replace intercom with the one from 'Internal communication system' (English only, keep --ui-zoom, Rooms/Vehicle groups, colors); check all 3 roles at 2160×1440.
- [x] AUTO button takes the blue highlight from the joystick and swaps Blade/Riper for speed, gear, corridor width and obstacle-attitude settings.
- [x] Refresh Command & Control with the latest Force Positions screen from Command Center Layers (new map buttons, PANDA names), keeping this console's top bar and intercom.
- [x] Fit reference-based obstacle icons into AUTO: CAUTIOUS no-entry, MODERATE ?, DETERMINED check; selections verified at 2160×1440 and fit at 1080×720.
- [x] Export Blade, Riper, Float Blade, Tilt both directions and Tilt left as SVG files in white, orange and red, with a dark-background preview.
- [x] Refine the right stopping icon so the vehicle clearly stands directly facing the boulder; preserve the other two icons.
- [x] Make Tilt a two-direction/one-direction toggle, default both, without blue highlighting; place it above Float Blade and verify at 2160×1440.
- [x] Add double-tap expanded views for Location, System status, Platform status, lights, Blade and Riper, with X to restore the normal screen; verified all six at 2160×1440, live light changes and smaller-screen fit; 36 tests pass.
- [x] Allow three-button Xbox assignments alongside existing pairs.
- [x] Add an assignable round button at the center of the Xbox D-pad (simulated input).
- [x] Add independent TO/AUTO Xbox command profiles, preserve saved assignments, and verify mode switching.
- [x] AUTO rail: footsteps button, controls 1/2/3, ABORT; Riper/POP cameras moved to a top-bar "vehicle systems" dropdown.
- [x] Open Planning from the top-left blue folder while preserving the shared top bar and vehicle state.
- [x] Reproduce the supplied Planning reference as a left menu with editable draft fields, collapsible sections and a side handle.
- [x] Verify AO drawing on orthophoto, last-vertex double-tap completion and Phase1 reference menu.
- [x] Keep AO in the current session, including screen switches, not after reload (user confirmed).
- [x] Add Route clearing task menu, open-route drawing and session save.
- [x] Add blade depth -40..-10 cm and right/left clearing direction; test rules and touch flow.
- [x] SAVE returns to Phase1 and lists actual saved tasks below Timeline with clearing icons and details.
- [x] Verify multiple-task counts, task updates and touch presentation.
- [x] Add Navigation task creation, AUTO behaviors and saved cards with distinct route color.
- [x] Mark clearing material direction along the route and verify both task types.
- [x] Add Phase1 READY to Vehicle and display committed routes on the vehicle orthophoto.
- [x] Share active task behaviors with AUTO, allowing navigation edits and clearing blade-height-only edits; verify touch flow.

- [x] Verify task SAVE returns to Phase for more tasks and Phase READY opens Vehicle.

- [x] Remove extra AUTO behavior box and choose the active task in Simulation.
- [x] Show task-stage icons below the vehicle orthophoto with active highlighting and verify shared rail changes.

- [x] Hide AUTO controls 1–3 during tasks, show read-only clearing direction, and move stages beneath the map; verified at 2160×1440.
- [x] Verify visible blade-height styling in Vehicle AUTO, including the same minus/plus controls as speed and corridor, and the 50%-opacity stage surface; touch check at 2160×1440 and five tests passed.
- [x] Overlay the 50%-opacity task stages at the bottom of the orthophoto without reducing the map viewport; verified at 2160×1440.
- [x] Show obstacle attitudes as text only and replace the lower-right ABORT artwork with a filled stop square; verified touch presentation and task flow at 2160×1440.

- [x] Set navigation routes white and clearing routes pink in both maps.
- [x] Add two-point belt breach planning, behavior settings, task SAVE, Timeline and Vehicle stage/read-only height.
- [x] Match the breach reference and rigid endpoint dragging from the confirmed choices.
- [x] Verify breach geometry, save flow and touch display at 2160×1440.

- [x] Match uploaded image-16: narrow centered pink rectangle, black diamond endpoints, white crossing segment and red arrow.

- [x] Implement rigid shared breach endpoint dragging and confirmed height labels.

- [x] Make breach endpoints circular in both maps.
- [x] Add midpoint rotation and blue-slider distance controls with minus/plus.
- [x] Verify geometry and touch editing at 2160×1440; 16 tests and SAVE/READY flow passed.

- [x] Add two-point belt construction with fixed height/length, editable width and pre-save move/rotation/direction.
- [x] Show locked construction in Timeline and Vehicle with 4 m strips, legend and progress in AUTO; simulation-only completion.
- [x] Test construction rules and SAVE/READY flow at 2160×1440; all 152 tests pass, including construction locking and progress.

- [x] Point construction arrows toward the thick belt edge in both directions and replace menu rotation with a draft-only orthophoto handle; verified drag, SAVE lock and Vehicle at 2160×1440.

- [x] Restrict task combinations to navigation/clearing; warn and preserve tasks for incompatible additions. Verified all ordering combinations and touch flow.
- [x] Show completed-task feedback in the stage strip, independently of the selected task, and verify simulation completion. Green checkmark and separate active highlight verified at 2160×1440; all 178 tests pass.
- [x] Match the centered combination warning to NADAV&IZHAKI alerts; verify breach/construction warnings and dismissal at 2160×1440 and 1280×1800.
- [x] Verify full-width orthophoto stage background at 50% transparency and green completed-stage borders, retaining chronological numbers and active selection; checked at 2160×1440.
- [x] Four icon-only task tabs with direct plus; blade heights named ZZ/XX/CC/BB; SPEED renamed VELOCITY; clearing segments green with check when completed and "?" when unknown (simulation-driven).
- [x] Move the task stages into the bottom status row under the video (expandable upward, stage and arrow states), Lat/Lon under the map; unknown and navigation segments green. Checked at 2160×1440 and 1080×720.
- [x] Show the bottom status row on every screen with an openable stage strip; Planning previews two vehicles (second is sample data), each collapsible. Checked at 2160×1440 and 1080×720.
- [x] Strip rises with the coordinates on Vehicle, vehicle name + toggle for a single vehicle too, C2 cursor band removed, Simulation "Sample tasks" (None/1/2). Checked at 2160×1440.

- [x] Replace Planning clearing height buttons with numeric minus/plus (-40..-10, step 10). Verified at 2160×1440, 1280×1800 and 1080×720; tests cover each step and limits.
- [x] Swap Construction/Breach TASK tabs; correct editors verified at all three check sizes.

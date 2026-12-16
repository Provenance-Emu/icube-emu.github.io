import Link from 'next/link';
import BlogArticle, { blogPostMetadata } from '@/components/blog/BlogArticle';

const SLUG = 'december-2026-update';
export const metadata = blogPostMetadata(SLUG);

export default function Post() {
  return (
    <BlogArticle slug={SLUG}>
      <p>
        Three changes from the first half of December, all on the daily <Link href="/testflight/">TestFlight build</Link>:
        an iPhone that knows which player it is on the Apple TV, a game whose boot hung can always be quit now, and
        nearby library sharing that works with Provenance and iFly.
      </p>

      <h2>Your iPhone as an Apple TV controller</h2>
      <p>
        iCube on iPhone could already act as a controller for iCube on Apple TV, sending buttons, motion and touch as a
        DSU server. It was one-way. The phone didn’t know which player it was, whether the TV read its gyro as a Wii
        Remote or a Nunchuk, or whether the TV had picked it up at all.
      </p>
      <p>
        There’s now a control channel between the two (#272). While the controller session runs, the phone listens on a
        TCP port it adds to its Bonjour record as <code>ctl=&lt;port&gt;</code>, and accepts only the TV you approved on
        the phone’s own prompt. The phone’s status line shows what the TV reports: “Player 1 · pointer and motion”,
        “Player 2 · Wii Remote”, or “Linked to &lt;TV&gt;” until the TV says. New on the phone:
      </p>
      <ul>
        <li>A Pointer Only layout: the whole screen aims the Wii pointer, with A and B along one edge.</li>
        <li>Remote Options: Mirror Buttons, Motion Moves (Wii Remote or Nunchuk), and while linked, the TV’s pointer sensitivity, invert and recenter.</li>
        <li>A touch area you resize by dragging its edge, kept per layout and orientation.</li>
      </ul>
      <p>
        Per-player input sources (#273) and pad profiles with motion binding (#271) landed alongside it. A third-party DSU
        client sees no change: the extra port exists only during the controller session.
      </p>
      <p>
        One TestFlight tester on a new Apple TV found that the phone never connected when the controller screen was
        opened from Settings instead of the library toolbar. Only the toolbar path published the controller role, so
        the TV never asked for the phone. Both paths publish it now (#280).
      </p>

      <h2>Quitting a game whose boot hung</h2>
      <p>
        When a boot hung, no exit worked. Quit tried to write the resume state and failed with “Couldn’t save before
        quitting”, Quit Without Saving dropped back into the hung game, and Reset System then Quit did the same. Every
        exit path paused the core first, on the UI thread, waiting for the CPU thread with no time limit. The only way
        out was force-quitting the app.
      </p>
      <p>
        Pausing now waits at most 2 seconds (#279). Plain Quit skips the resume save when the game never reached
        running. If a quit hasn’t finished after 8 seconds, an alert offers Keep Waiting or Close iCube, and if no frame
        has appeared 15 seconds after the game screen opened, a “Still starting…” capsule offers Quit. This is tested in
        the simulator (29 tests) and not yet reproduced on a device.
      </p>

      <h2>Nearby sharing with Provenance and iFly</h2>
      <p>
        iCube’s nearby libraries moved from its own <code>_icube-continuity._tcp</code> protocol to{' '}
        <a href="https://github.com/Provenance-Emu/ContinuityKit">ContinuityKit 2.0.0</a> (#255), the same one
        Provenance and iFly now use. Any of the three apps can browse the others and copy a game it can run, over TLS
        with PIN pairing. Old pairings aren’t migrated, so pair once more. Saves don’t move between devices yet; that
        waits on shared save rules after Provenance 3.4.0 ships.
      </p>

      <h2>Smaller things</h2>
      <ul>
        <li>Triforce arcade panel and console Reset on the controller skins that have them (#242).</li>
        <li>Homebrew boots with a picture, and MSAA is off where Metal aborted on it (#253).</li>
        <li>Holding Select opens the menu in Wii games that use the button; the first tap that goes to the game shows a hint saying so (#280).</li>
        <li>The build fetches a pinned, prebuilt Dolphin core release instead of keeping the framework in git (#281).</li>
      </ul>
    </BlogArticle>
  );
}

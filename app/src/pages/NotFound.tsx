// SPDX-License-Identifier: MIT

import { Link } from "../router.tsx";

export function NotFound() {
  return (
    <section className="hero">
      <h1>Not found</h1>
      <p>
        There is no such page. <Link href="/">See every theme</Link>.
      </p>
    </section>
  );
}

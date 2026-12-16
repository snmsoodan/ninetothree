/**
 * The long reads, on the phone.
 *
 * The list is the guide's own order, resolved from the same article registry the
 * web builds its pages from.
 */
import { useMemo } from "react";
import { useRouter } from "expo-router";
import { ReadIndex, type ReadHandlers } from "../../src/read-screen";
import { readIndexView } from "../../src/read";
import type { Href } from "../../src/routes";

export default function ReadIndexScreen() {
  const router = useRouter();
  const model = useMemo(() => readIndexView(), []);

  const handlers: Pick<ReadHandlers, "onOpenHref"> = {
    onOpenHref: (href) => router.push(href as Href),
  };

  return <ReadIndex model={model} handlers={handlers} />;
}

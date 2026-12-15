import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, screen } from "@testing-library/react";
import { Linking } from "react-native";
import { ARTICLES } from "@ninetothree/content/article-registry";

import { readArticleView, readIndexView } from "./read";
import { renderRoute } from "./app-test-utils";
import ReadScreen from "../app/read/[slug]";
import ReadIndexScreen from "../app/read/index";

const router = vi.hoisted(() => ({
  push: vi.fn(),
  replace: vi.fn(),
  back: vi.fn(),
  canGoBack: vi.fn(() => true),
}));

const params = vi.hoisted(() => ({ value: {} as Record<string, string | string[] | undefined> }));

vi.mock("expo-router", () => ({
  useRouter: () => router,
  useLocalSearchParams: () => params.value,
}));

const ARTICLE = ARTICLES.find((article) => article.domain === "mind")!;
const ARTICLE_MODEL = readArticleView(ARTICLE.id);
if (!ARTICLE_MODEL.found || ARTICLE_MODEL.related.length === 0) {
  throw new Error("expected a mind article with related steps");
}

beforeEach(() => {
  router.push.mockReset();
  router.back.mockReset();
  params.value = {};
  vi.restoreAllMocks();
});

describe("the read article route", () => {
  it("answers a missing or malformed slug with the not-here page", () => {
    const { unmount } = renderRoute(<ReadScreen />);
    expect(screen.getByTestId("screen-read-missing")).toBeTruthy();
    unmount();

    params.value = { slug: "Not A Slug" };
    renderRoute(<ReadScreen />);
    expect(screen.getByTestId("screen-read-missing")).toBeTruthy();
  });

  it("reads an article slug, including an array slug from the router", () => {
    const model = readArticleView(ARTICLE.id);
    if (!model.found) throw new Error("expected article");
    params.value = { slug: [ARTICLE.id] };
    renderRoute(<ReadScreen />);
    expect(screen.getByTestId("screen-read-article")).toBeTruthy();
    expect(screen.getByText(model.title)).toBeTruthy();
    expect(screen.getByText(model.sourcesLabel)).toBeTruthy();
  });

  it("opens a related step with its hash as the at parameter", () => {
    params.value = { slug: ARTICLE.id };
    const model = readArticleView(ARTICLE.id);
    if (!model.found) throw new Error("expected article");
    const related = model.related[0]!;
    const [path, hash] = related.href.split("#");
    renderRoute(<ReadScreen />);
    fireEvent.click(screen.getByTestId(`related-${related.id}`));
    expect(router.push).toHaveBeenCalledWith(`${path}?at=${encodeURIComponent(hash!)}`);
  });

  it("opens a source and dials the crisis and support numbers", () => {
    const openURL = vi.spyOn(Linking, "openURL").mockResolvedValue(undefined);
    params.value = { slug: ARTICLE.id };
    const model = readArticleView(ARTICLE.id);
    if (!model.found) throw new Error("expected article");
    renderRoute(<ReadScreen />);

    fireEvent.click(screen.getByTestId("source-0"));
    expect(openURL).toHaveBeenCalledWith(model.sources[0]!.url);

    fireEvent.click(screen.getByTestId("call-crisis"));
    expect(openURL).toHaveBeenCalledWith(`tel:${model.crisisNumber.replace(/[^0-9+]/g, "")}`);

    fireEvent.click(screen.getByTestId("call-support"));
    expect(openURL).toHaveBeenCalledWith(`tel:${model.supportNumber.replace(/[^0-9+]/g, "")}`);
  });

  it("goes back from the article", () => {
    params.value = { slug: ARTICLE.id };
    renderRoute(<ReadScreen />);
    fireEvent.click(screen.getByTestId("read-back"));
    expect(router.back).toHaveBeenCalledTimes(1);
  });
});

describe("the read index route", () => {
  it("lists every article and opens the chosen one", () => {
    const model = readIndexView();
    const first = model.rows[0]!;
    renderRoute(<ReadIndexScreen />);
    expect(screen.getAllByTestId(/^article-/)).toHaveLength(ARTICLES.length);
    fireEvent.click(screen.getByTestId(`open-${first.id}`));
    expect(router.push).toHaveBeenCalledWith(first.href);
  });
});

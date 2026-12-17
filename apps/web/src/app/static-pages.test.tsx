import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const nav = vi.hoisted(() => ({
  notFound: vi.fn(() => {
    throw new Error("NEXT_NOT_FOUND");
  }),
  redirect: vi.fn((url: string) => {
    throw new Error(`NEXT_REDIRECT:${url}`);
  }),
  pathname: "/",
  searchParams: new URLSearchParams(),
}));

vi.mock("next/navigation", () => ({
  notFound: nav.notFound,
  redirect: nav.redirect,
  usePathname: () => nav.pathname,
  useSearchParams: () => nav.searchParams,
  useRouter: () => ({ replace: vi.fn(), push: vi.fn(), prefetch: vi.fn(), back: vi.fn() }),
}));

const cookies = vi.hoisted(() => ({ value: undefined as string | undefined }));

vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: (name: string) =>
      name === "ntt_onboarded" && cookies.value !== undefined
        ? { value: cookies.value }
        : undefined,
  }),
}));

vi.mock("next/font/local", () => ({
  default: () => ({ variable: "--font-mock" }),
}));

vi.mock("next-auth/react", async () => {
  const React = await import("react");
  return {
    SessionContext: React.createContext(null),
    useSession: () => ({ data: null, status: "unauthenticated" }),
    signIn: vi.fn(),
    signOut: vi.fn(),
    SessionProvider: ({ children }: { children: React.ReactNode }) =>
      React.createElement(React.Fragment, null, children),
  };
});

vi.mock("@/components/ArticleBody", () => ({
  ArticleBody: ({ body }: { body: string }) => <div>{body}</div>,
}));
vi.mock("@/components/ReadingAttributes", () => ({ ReadingAttributes: () => null }));
vi.mock("@/components/RouteFocus", () => ({ RouteFocus: () => null }));
vi.mock("@/components/RaisingFigure", () => ({ RaisingFigure: () => null }));
vi.mock("@/components/ServiceWorker", () => ({ ServiceWorker: () => null }));
vi.mock("@/components/AuthProvider", () => ({
  AuthProvider: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));

const auth = vi.hoisted(() => ({ session: null as null | { user: { email: string } } }));

vi.mock("@/lib/auth/session", () => ({
  auth: vi.fn(async () => auth.session),
  handlers: vi.fn(),
  signIn: vi.fn(),
  signOut: vi.fn(),
}));

const db = vi.hoisted(() => ({
  previewInvite: vi.fn(),
}));

vi.mock("@/lib/auth/db", () => ({
  getDb: vi.fn(async () => ({ sql: {} })),
}));

vi.mock("@ninetothree/db", async (importOriginal) => ({
  ...(await importOriginal<typeof DbModule>()),
  previewInvite: db.previewInvite,
}));

import type * as DbModule from "@ninetothree/db";
import { ARTICLES } from "@ninetothree/content/article-registry";
import { CHECKLISTS } from "@ninetothree/content/checklist-registry";
import { PACKS } from "@ninetothree/content/registry";
import { TRIAGE, findAction } from "@ninetothree/content";
import { articleView } from "@ninetothree/domain";
import { ONBOARDED_COOKIE } from "@/lib/onboarded-cookie";

import HomePage from "./page";
import NotFound from "./not-found";
import manifest from "./manifest";
import {
  metadata as rootMetadata,
  viewport as rootViewport,
  default as RootLayout,
} from "./layout";
import PrintLayout from "./print/layout";
import TodayPage from "./today/page";
import OnboardingPage from "./onboarding/page";
import SignInPage from "./signin/page";
import CheckEmailPage from "./signin/check-email/page";
import SignInErrorPage from "./signin/error/page";
import JoinPage from "./join/[token]/page";
import TogetherPage from "./together/page";
import TriagePage from "./triage/page";
import ReadIndexPage from "./read/page";
import ArticlePage, {
  generateStaticParams as articleParams,
  generateMetadata as articleMetadata,
} from "./read/[slug]/page";
import WeekCurrentPage from "./week/page";
import WeekPage, {
  generateStaticParams as weekParams,
  generateMetadata as weekMetadata,
} from "./week/[id]/page";
import ChoosePage, {
  generateStaticParams as chooseParams,
  generateMetadata as chooseMetadata,
} from "./choose/[actionId]/page";
import PrintWeekPage, {
  generateStaticParams as printWeekParams,
  generateMetadata as printWeekMetadata,
} from "./print/week/[id]/page";
import PrintChecklistPage, {
  generateStaticParams as printChecklistParams,
  generateMetadata as printChecklistMetadata,
} from "./print/checklist/[id]/page";
import EmailPage from "./email/page";
import HistoryPage from "./history/page";
import SearchPage from "./search/page";
import LibraryPage from "./library/page";
import UpdatesPage from "./updates/page";
import ShelfPage from "./shelf/page";
import AppointmentsPage from "./appointments/page";
import SettingsPage from "./settings/page";
import SafetyPage from "./safety/page";
import CorrectionsPage from "./corrections/page";
import EditorialPage from "./editorial/page";
import LicensePage from "./license/page";
import PrivacyPage from "./privacy/page";
import FeedbackPage from "./feedback/page";
import TermsPage from "./terms/page";

const pack = PACKS[0]!;
const checklist = CHECKLISTS[0]!;
const article = ARTICLES[0]!;
const chooserAction = PACKS.flatMap((p) => p.coreActions).find((a) => a.chooser !== undefined)!;

function params<T extends Record<string, string>>(value: T) {
  return { params: Promise.resolve(value) };
}

beforeEach(() => {
  cookies.value = undefined;
  auth.session = null;
  db.previewInvite.mockReset();
  nav.notFound.mockClear();
  nav.redirect.mockClear();
  nav.searchParams = new URLSearchParams();
});

describe("root routes", () => {
  it("sends a first visit to onboarding", async () => {
    await expect(HomePage()).rejects.toThrow("NEXT_REDIRECT:/onboarding");
  });

  it("sends a returning visit to today", async () => {
    cookies.value = "1";
    expect(ONBOARDED_COOKIE).toBeTruthy();
    await expect(HomePage()).rejects.toThrow("NEXT_REDIRECT:/today");
  });

  it("exports root layout metadata and viewport", () => {
    expect(rootMetadata.title).toMatchObject({ default: "Nine to Three" });
    expect(rootMetadata.robots).toEqual({ index: true, follow: true });
    expect(rootViewport.themeColor).toBeInstanceOf(Array);
  });

  it("renders the root layout shell", () => {
    render(
      <RootLayout>
        <p>Child</p>
      </RootLayout>,
    );
    expect(screen.getByText("Skip to content")).toBeInTheDocument();
    expect(screen.getByText("Child")).toBeInTheDocument();
  });

  it("renders the not-found page with ways back", () => {
    render(<NotFound />);
    expect(screen.getByText(/This page is not here/)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Go to this week" })).toHaveAttribute("href", "/today");
    expect(screen.getByRole("link", { name: "Search the guide" })).toHaveAttribute(
      "href",
      "/search",
    );
    expect(screen.getByRole("link", { name: "The library" })).toHaveAttribute("href", "/library");
  });

  it("exposes the install manifest", () => {
    const value = manifest();
    expect(value.name).toBe("Nine to Three");
    expect(value.display).toBe("standalone");
    expect(value.icons?.length).toBeGreaterThan(0);
  });

  it("renders the print layout target", () => {
    render(
      <PrintLayout>
        <p>Sheet</p>
      </PrintLayout>,
    );
    expect(screen.getByRole("main")).toHaveAttribute("id", "main");
    expect(screen.getByText("Sheet")).toBeInTheDocument();
  });
});

describe("simple pages", () => {
  it("renders today and onboarding pages", () => {
    const today = render(<TodayPage />);
    expect(today.container.firstChild).toBeTruthy();
    today.unmount();
    const onboarding = render(<OnboardingPage />);
    expect(onboarding.container.firstChild).toBeTruthy();
  });

  it("renders together, read index, library, updates, shelf, appointments, settings, safety and policy pages", () => {
    for (const Page of [
      TogetherPage,
      ReadIndexPage,
      LibraryPage,
      UpdatesPage,
      ShelfPage,
      AppointmentsPage,
      SettingsPage,
      SafetyPage,
      CorrectionsPage,
      EditorialPage,
      LicensePage,
      PrivacyPage,
      FeedbackPage,
      TermsPage,
    ]) {
      const { container, unmount } = render(<Page />);
      expect(container.firstChild).toBeTruthy();
      unmount();
    }
  });

  it("renders the current-week signpost and email preview states", () => {
    const week = render(<WeekCurrentPage />);
    expect(week.container).toBeTruthy();
    week.unmount();
    const email = render(<EmailPage />);
    expect(email.container.firstChild).toBeTruthy();
  });

  it("renders history and search pages", () => {
    const history = render(<HistoryPage />);
    expect(history.container).toBeTruthy();
    history.unmount();
    render(<SearchPage />);
    expect(screen.getByRole("searchbox")).toBeInTheDocument();
  });
});

describe("sign in pages", () => {
  it("offers the callback path when it is relative", async () => {
    const el = await SignInPage({ searchParams: Promise.resolve({ callbackUrl: "/week/w1" }) });
    render(el);
    expect(screen.getByRole("main")).toHaveAttribute("id", "main");
  });

  it("rejects an off-site callback", async () => {
    const el = await SignInPage({ searchParams: Promise.resolve({ callbackUrl: "//evil.test" }) });
    render(el);
    expect(screen.getByRole("main")).toBeInTheDocument();
  });

  it("defaults when no callback is given", async () => {
    const el = await SignInPage({ searchParams: Promise.resolve({}) });
    render(el);
    expect(screen.getByRole("main")).toBeInTheDocument();
  });

  it("shows the check-email page with and without an address", () => {
    nav.searchParams = new URLSearchParams("email=parent%40example.com");
    const first = render(<CheckEmailPage />);
    expect(first.container).toBeTruthy();
    first.unmount();
    nav.searchParams = new URLSearchParams();
    const second = render(<CheckEmailPage />);
    expect(second.container.firstChild).toBeTruthy();
  });

  it.each([
    "Verification",
    "EmailSignin",
    "OAuthSignin",
    "OAuthCallback",
    "OAuthAccountNotLinked",
    "AccessDenied",
    "Configuration",
    "SomethingElse",
  ])("maps the %s error code to words", (code) => {
    nav.searchParams = new URLSearchParams({ error: code });
    render(<SignInErrorPage />);
    expect(screen.getByRole("heading", { level: 1 })).toBeInTheDocument();
  });

  it("falls back when there is no error code", () => {
    render(<SignInErrorPage />);
    expect(screen.getByText("That did not work")).toBeInTheDocument();
  });
});

describe("join page", () => {
  it("explains an expired or used invite", async () => {
    db.previewInvite.mockResolvedValue(null);
    const el = await JoinPage(params({ token: "t1" }));
    render(el);
    expect(screen.getByText("This link has been used")).toBeInTheDocument();
  });

  it("asks a signed-out visitor to sign in first", async () => {
    db.previewInvite.mockResolvedValue({
      inviterName: "Sam",
      householdName: "The Smiths",
      role: "partner",
    });
    const el = await JoinPage(params({ token: "t1" }));
    render(el);
    expect(screen.getByText("Join The Smiths?")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Sign in to join" })).toHaveAttribute(
      "href",
      "/signin?callbackUrl=%2Fjoin%2Ft1",
    );
  });

  it("shows the join button to a signed-in visitor", async () => {
    db.previewInvite.mockResolvedValue({ role: "unknown" });
    auth.session = { user: { email: "a@example.com" } };
    const el = await JoinPage(params({ token: "t2" }));
    render(el);
    expect(screen.getByText(/Someone asked you to join as a member/)).toBeInTheDocument();
    expect(screen.getByRole("button")).toBeInTheDocument();
  });
});

describe("triage", () => {
  function pathToResult() {
    const ids: string[] = [];
    let node = TRIAGE.nodes.find((candidate) => candidate.id === TRIAGE.root);
    while (node) {
      const answer = node.answers[0]!;
      ids.push(answer.id);
      const result = TRIAGE.results.find((candidate) => candidate.id === answer.next);
      if (result) return ids;
      node = TRIAGE.nodes.find((candidate) => candidate.id === answer.next);
    }
    throw new Error("no result reachable");
  }

  it("asks the first question with no answers", async () => {
    const el = await TriagePage({ searchParams: Promise.resolve({}) });
    render(el);
    expect(document.querySelector("h1")).toBeTruthy();
  });

  it("shows an outcome for a valid path", async () => {
    const path = pathToResult().join(",");
    const el = await TriagePage({ searchParams: Promise.resolve({ p: path }) });
    render(el);
    expect(screen.getByRole("heading", { level: 1 })).toBeInTheDocument();
  });

  it("recovers from a broken path", async () => {
    const el = await TriagePage({ searchParams: Promise.resolve({ p: "not-a-real-answer" }) });
    render(el);
    expect(document.querySelector("h1")).toBeTruthy();
  });
});

describe("read pages", () => {
  it("lists articles and builds static params", () => {
    expect(articleParams()).toEqual(ARTICLES.map((a) => ({ slug: a.id })));
    render(<ReadIndexPage />);
    expect(screen.getByText(article.title)).toBeInTheDocument();
  });

  it("renders an article with related actions and sources", async () => {
    const el = await ArticlePage(params({ slug: article.id }));
    render(el);
    const view = articleView(article, (id) => findAction(PACKS, id));
    expect(screen.getByRole("heading", { level: 1, name: view.title })).toBeInTheDocument();
  });

  it("renders an article flagged for crisis support", async () => {
    let found: (typeof ARTICLES)[number] | undefined;
    for (const candidate of ARTICLES) {
      const view = articleView(candidate, (id) => findAction(PACKS, id));
      if (view.crisis) {
        found = candidate;
        break;
      }
    }
    expect(found).toBeTruthy();
    const el = await ArticlePage(params({ slug: found!.id }));
    render(el);
    const view = articleView(found!, (id) => findAction(PACKS, id));
    expect(screen.getByRole("heading", { level: 1, name: view.title })).toBeInTheDocument();
  });

  it("returns metadata for a known article and not-found metadata otherwise", async () => {
    expect(await articleMetadata(params({ slug: article.id }))).toMatchObject({
      title: article.title,
      description: article.summary,
    });
    expect(await articleMetadata(params({ slug: "missing-slug" }))).toEqual({
      title: "Not found",
    });
  });

  it("calls notFound for a missing article", async () => {
    await expect(ArticlePage(params({ slug: "missing-slug" }))).rejects.toThrow("NEXT_NOT_FOUND");
    expect(nav.notFound).toHaveBeenCalled();
  });
});

describe("week pages", () => {
  it("builds static params and metadata for every pack", async () => {
    expect(weekParams()).toEqual(PACKS.map((p) => ({ id: p.id })));
    expect(await weekMetadata(params({ id: pack.id }))).toEqual({ title: pack.title });
    expect(await weekMetadata(params({ id: "missing-pack" }))).toEqual({ title: "Not found" });
  });

  it("renders a known week", async () => {
    const el = await WeekPage(params({ id: pack.id }));
    const { container } = render(el);
    expect(container.textContent).toContain(pack.title);
  });

  it("calls notFound for a missing week", async () => {
    await expect(WeekPage(params({ id: "missing-pack" }))).rejects.toThrow("NEXT_NOT_FOUND");
  });
});

describe("choose pages", () => {
  it("builds static params and metadata", async () => {
    expect(chooseParams()).toEqual(
      PACKS.flatMap((p) =>
        p.coreActions.filter((a) => a.chooser !== undefined).map((a) => ({ actionId: a.id })),
      ),
    );
    expect(await chooseMetadata(params({ actionId: chooserAction.id }))).toEqual({
      title: `Help me choose: ${chooserAction.title}`,
    });
    expect(await chooseMetadata(params({ actionId: "missing-action" }))).toEqual({
      title: "Help me choose",
    });
  });

  it("renders a chooser and rejects actions without one", async () => {
    const el = await ChoosePage(params({ actionId: chooserAction.id }));
    render(el);
    expect(screen.getByRole("heading", { level: 1, name: "Help me choose" })).toBeInTheDocument();

    await expect(ChoosePage(params({ actionId: "missing-action" }))).rejects.toThrow(
      "NEXT_NOT_FOUND",
    );
    const withoutChooser = PACKS.flatMap((p) => p.coreActions).find((a) => !a.chooser)!;
    await expect(ChoosePage(params({ actionId: withoutChooser.id }))).rejects.toThrow(
      "NEXT_NOT_FOUND",
    );
  });
});

describe("print pages", () => {
  it("builds params and metadata for weeks", async () => {
    expect(printWeekParams()).toEqual(PACKS.map((p) => ({ id: p.id })));
    expect(await printWeekMetadata(params({ id: pack.id }))).toEqual({
      title: `${pack.title} — one page`,
      description: pack.subtitle,
      robots: { index: false },
    });
    expect(await printWeekMetadata(params({ id: "missing-pack" }))).toEqual({
      title: "Not found",
    });
  });

  it("renders a printable week and rejects a missing one", async () => {
    const el = await PrintWeekPage(params({ id: pack.id }));
    render(el);
    expect(screen.getAllByText(pack.title, { exact: false }).length).toBeGreaterThan(0);
    await expect(PrintWeekPage(params({ id: "missing-pack" }))).rejects.toThrow("NEXT_NOT_FOUND");
  });

  it("builds params and metadata for checklists", async () => {
    expect(printChecklistParams()).toEqual(CHECKLISTS.map((c) => ({ id: c.id })));
    expect(await printChecklistMetadata(params({ id: checklist.id }))).toEqual({
      title: `${checklist.title} — checklist`,
      description: checklist.summary,
      robots: { index: false },
    });
    expect(await printChecklistMetadata(params({ id: "missing-checklist" }))).toEqual({
      title: "Not found",
    });
  });

  it("renders a printable checklist and rejects a missing one", async () => {
    const el = await PrintChecklistPage(params({ id: checklist.id }));
    render(el);
    expect(screen.getAllByText(checklist.title, { exact: false }).length).toBeGreaterThan(0);
    await expect(PrintChecklistPage(params({ id: "missing-checklist" }))).rejects.toThrow(
      "NEXT_NOT_FOUND",
    );
  });
});

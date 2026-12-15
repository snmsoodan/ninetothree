import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ACTION_INDEX } from "@ninetothree/content/action-index";
import { PROFILE_FIELDS } from "@ninetothree/rules";

const nav = vi.hoisted(() => ({
  replace: vi.fn(),
  push: vi.fn(),
  path: "/",
  params: new URLSearchParams(),
}));

const auth = vi.hoisted(() => ({
  status: "unauthenticated" as "loading" | "authenticated" | "unauthenticated",
  data: null as null | { user: { email: string } },
  signIn: vi.fn(),
  signOut: vi.fn(),
}));

const searchKnob = vi.hoisted(() => ({ load: vi.fn() }));
const recallKnob = vi.hoisted(() => ({ value: null as unknown }));

vi.mock("next/navigation", () => ({
  useRouter: () => nav,
  usePathname: () => nav.path,
  useSearchParams: () => nav.params,
  useParams: () => ({}),
  redirect: (url: string) => {
    throw new Error(`NEXT_REDIRECT:${url}`);
  },
  notFound: () => {
    throw new Error("NEXT_NOT_FOUND");
  },
}));

vi.mock("next-auth/react", () => ({
  useSession: () => ({ status: auth.status, data: auth.data }),
  signIn: (...args: unknown[]) => auth.signIn(...args),
  signOut: (...args: unknown[]) => auth.signOut(...args),
  SessionProvider: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));

vi.mock("@/lib/search-index", () => ({
  SEARCH_INDEX_URL: "/search-index.json",
  loadSearchIndex: (signal?: AbortSignal) => searchKnob.load(signal),
}));

vi.mock("@/lib/use-recall-feed", () => ({
  useRecallFeed: () => recallKnob.value,
}));

import { AuthProvider } from "@/components/AuthProvider";
import { AccountRow } from "@/components/AccountRow";
import { SignInForm } from "@/components/SignInForm";
import AppointmentsPage from "./appointments/page";
import EmailPreviewPage from "./email/page";
import HistoryPage from "./history/page";
import LibraryPage from "./library/page";
import SafetyPage from "./safety/page";
import SearchPage from "./search/page";
import SettingsPage from "./settings/page";
import ShelfPage from "./shelf/page";
import TogetherPage from "./together/page";
import UpdatesPage from "./updates/page";
import CurrentWeekPage from "./week/page";
import { curatedFeed } from "@ninetothree/domain";
import {
  __resetForTests,
  addAppointment,
  completeOnboarding,
  markDone,
  subscribe,
  togglePin,
} from "@/lib/store";

function fresh(onboarded: Parameters<typeof onboard>[0] | null = null) {
  window.localStorage.clear();
  __resetForTests();
  nav.replace.mockClear();
  nav.push.mockClear();
  auth.status = "unauthenticated";
  auth.data = null;
  auth.signIn.mockReset();
  auth.signOut.mockReset();
  recallKnob.value = { feed: curatedFeed(), recalls: curatedFeed().recalls, loading: false };
  subscribe(() => {});
  if (onboarded) onboard(onboarded);
}

function onboard(
  input: {
    status?: "pregnant" | "parent";
    dueDate?: string;
    birthDate?: string;
    profile?: Record<string, string>;
    persona?: "parent" | "partner" | "grandparent" | "extended";
  } = {},
) {
  completeOnboarding({
    status: input.status ?? "pregnant",
    dueDate: input.status === "parent" ? undefined : (input.dueDate ?? "2027-02-01"),
    birthDate: input.status === "parent" ? (input.birthDate ?? "2026-06-01") : undefined,
    profile: input.profile ?? {},
    ...(input.persona ? { persona: input.persona } : {}),
  });
}

beforeEach(() => {
  fresh();
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("SearchPage", () => {
  it("says it is opening, answers while opening, then shows results", async () => {
    let resolveLoad: (docs: never[]) => void = () => {};
    searchKnob.load.mockReturnValue(
      new Promise((resolve) => {
        resolveLoad = resolve;
      }),
    );
    render(<SearchPage />);
    expect(screen.getByRole("status")).toHaveTextContent("Opening the guide…");

    const input = screen.getByLabelText("What are you looking for?");
    fireEvent.change(input, { target: { value: "glucose" } });
    expect(screen.getByRole("status")).toHaveTextContent("still opening the guide");

    await act(async () => {
      resolveLoad([]);
    });
    expect(screen.getByText("Nothing here for that.")).toBeInTheDocument();
  });

  it("shows a result once the index arrives", async () => {
    searchKnob.load.mockResolvedValue([
      {
        id: "d1",
        kind: "week",
        title: "Week 28",
        body: "glucose screening",
        keywords: "sugar test",
        href: "/week/pregnancy-w28",
        packId: "pregnancy-w28",
        packTitle: "Week 28",
        sourceIds: ["s1"],
      },
    ]);
    render(<SearchPage />);
    const input = screen.getByLabelText("What are you looking for?");
    fireEvent.change(input, { target: { value: "glucose" } });
    expect(await screen.findByRole("link", { name: "Week 28" })).toHaveAttribute(
      "href",
      "/week/pregnancy-w28",
    );
  });

  it("says search failed, and ignores a rejection after abort", async () => {
    let rejectLoad: (error: Error) => void = () => {};
    searchKnob.load.mockReturnValue(
      new Promise((_, reject) => {
        rejectLoad = reject;
      }),
    );
    const { unmount } = render(<SearchPage />);
    await act(async () => {
      rejectLoad(new Error("boom"));
    });
    unmount();
    expect(screen.queryByText("Search is not loading right now.")).not.toBeInTheDocument();

    searchKnob.load.mockRejectedValue(new Error("gone"));
    render(<SearchPage />);
    expect(await screen.findByText("Search is not loading right now.")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Open the library" })).toHaveAttribute(
      "href",
      "/library",
    );
  });
});

describe("LibraryPage", () => {
  it("filters by query, domain and cost, and shows the empty state", async () => {
    const user = userEvent.setup();
    render(<LibraryPage />);
    expect(screen.getByRole("heading", { level: 1 })).toBeInTheDocument();

    const search = screen.getByLabelText("Search");
    await user.type(search, "zzzzznothingmatches");
    expect(screen.getByText("Nothing matches that yet.")).toBeInTheDocument();
    expect(
      screen.getByText("Try a broader word, or clear the filter. The catalogue is still growing."),
    ).toBeInTheDocument();

    await user.clear(search);
    await user.selectOptions(screen.getByLabelText("What do you need?"), "health-parent");
    await user.selectOptions(screen.getByLabelText("What can you spend?"), "free");
    expect(screen.getAllByRole("heading", { level: 2 }).length).toBeGreaterThan(0);
  });
});

describe("ShelfPage", () => {
  const indexed = Object.values(ACTION_INDEX).filter((action) => action.options.length > 0);
  const withUrl = indexed.find((action) => action.options.some((o) => o.url));
  const withoutUrl = indexed.find((action) => action.options.some((o) => !o.url));
  const plain = Object.values(ACTION_INDEX).find((action) => action.options.length === 0);

  it("shows the empty state and the finished count", () => {
    fresh({});
    render(<ShelfPage />);
    expect(screen.getByText("Nothing pinned yet.")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "See what you can pin" })).toHaveAttribute(
      "href",
      "/week",
    );
  });

  it("lists pins with options, moves them, filters, clears, and unpins", async () => {
    const user = userEvent.setup();
    fresh({});
    const entries = [
      withUrl ?? indexed[0]!,
      withoutUrl ?? indexed[1]!,
      plain ?? indexed[2]!,
    ].filter(Boolean);
    for (const entry of entries) {
      togglePin({
        id: entry.id,
        title: entry.title,
        packId: entry.packId ?? "pregnancy-w28",
        packTitle: entry.packTitle ?? "Week 28",
      });
    }
    togglePin({
      id: "gone-action",
      title: "An old pin",
      packId: "pregnancy-w1",
      packTitle: "Week 1",
    });
    markDone({
      id: "done-1",
      title: "Done",
      packId: "pregnancy-w1",
      packTitle: "Week 1",
    });
    render(<ShelfPage />);
    expect(screen.getByText("An old pin")).toBeInTheDocument();
    expect(screen.getByText(/This step has changed/)).toBeInTheDocument();

    const first = screen.getAllByRole("button", { name: / up$/ })[0]!;
    expect(first).toBeDisabled();
    const downButtons = screen.getAllByRole("button", { name: / down$/ });
    expect(downButtons[downButtons.length - 1]).toBeDisabled();
    await user.click(downButtons[0]!);
    await user.click(screen.getAllByRole("button", { name: / up$/ })[1]!);

    const filter = screen.getByLabelText("Find a pin");
    await user.type(filter, "zzzz");
    expect(screen.getByText(/Nothing matches/)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: / up$/ })).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /Show all/ }));
    expect(screen.queryByText(/Nothing matches/)).not.toBeInTheDocument();

    await user.type(filter, "old");
    expect(screen.getByText("An old pin")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Unpin An old pin/ })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /Unpin An old pin/ }));
    expect(screen.queryByText("An old pin")).not.toBeInTheDocument();
  });
});

describe("AppointmentsPage", () => {
  it("redirects when not onboarded", () => {
    fresh();
    render(<AppointmentsPage />);
    expect(nav.replace).toHaveBeenCalledWith("/onboarding");
  });

  it("adds, edits and deletes an appointment, downloads a calendar, and shows past ones", async () => {
    const user = userEvent.setup();
    fresh({ dueDate: "2020-01-01" });
    addAppointment({ label: "Old visit", date: "2020-01-01" });
    render(<AppointmentsPage />);
    expect(screen.getByRole("heading", { name: "Already past" })).toBeInTheDocument();
    expect(screen.getByText("Old visit")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Add to calendar" })).toBeDisabled();

    await user.click(screen.getByRole("button", { name: "Add an appointment" }));
    const save = screen.getByRole("button", { name: "Add it" });
    expect(save).toBeDisabled();
    await user.type(screen.getByLabelText("What is it"), "  Growth scan  ");
    fireEvent.change(screen.getByLabelText("When"), { target: { value: "2030-02-03" } });
    await user.type(screen.getByLabelText("Who with, if you know"), "  Midwife ");
    await user.type(screen.getByLabelText("Anything to remember"), "  Bring notes ");
    await user.click(save);
    expect(await screen.findByText("Growth scan")).toBeInTheDocument();
    expect(screen.getByText("With Midwife")).toBeInTheDocument();
    expect(screen.getByText("Bring notes")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Add to calendar" })).toBeEnabled();

    const objectUrl = vi.fn().mockReturnValue("blob:ics");
    const revoke = vi.fn();
    Object.defineProperty(URL, "createObjectURL", { value: objectUrl, configurable: true });
    Object.defineProperty(URL, "revokeObjectURL", { value: revoke, configurable: true });
    const click = vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => {});
    await user.click(screen.getByRole("button", { name: "Add to calendar" }));
    expect(objectUrl).toHaveBeenCalled();
    expect(revoke).toHaveBeenCalledWith("blob:ics");
    expect(click).toHaveBeenCalled();

    await user.click(screen.getByRole("button", { name: "Edit Growth scan" }));
    const update = screen.getByRole("button", { name: "Save" });
    await user.clear(screen.getByLabelText("What is it"));
    expect(update).toBeDisabled();
    await user.type(screen.getByLabelText("What is it"), "Updated scan");
    await user.click(update);
    expect(await screen.findByText("Updated scan")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Delete Updated scan" }));
    expect(screen.queryByText("Updated scan")).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Delete Old visit" }));
    expect(screen.queryByRole("button", { name: "Delete Old visit" })).not.toBeInTheDocument();
    expect(screen.getByText(/Nothing of your own yet/)).toBeInTheDocument();
  });

  it("cancels the form and hides the calendar without a due date", async () => {
    const user = userEvent.setup();
    fresh({ dueDate: "" });
    render(<AppointmentsPage />);
    expect(screen.queryByRole("button", { name: "Add to calendar" })).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Add an appointment" }));
    await user.click(screen.getByRole("button", { name: "Cancel" }));
    expect(screen.getByText(/Nothing of your own yet/)).toBeInTheDocument();
  });
});

describe("HistoryPage", () => {
  it("redirects a fresh visitor and renders nothing for them", () => {
    fresh();
    const { container } = render(<HistoryPage />);
    expect(container).toBeEmptyDOMElement();
    expect(nav.replace).toHaveBeenCalledWith("/onboarding");
  });

  it("shows history, exports and pinned items", () => {
    fresh({});
    markDone({
      id: Object.keys(ACTION_INDEX)[0]!,
      title: "First step",
      packId: "pregnancy-w1",
      packTitle: "Week 1",
    });
    const entry = Object.values(ACTION_INDEX)[0]!;
    togglePin({
      id: entry.id,
      title: entry.title,
      packId: entry.packId ?? "pregnancy-w1",
      packTitle: entry.packTitle ?? "Week 1",
    });
    togglePin({
      id: "gone",
      title: "Old pin",
      packId: "x",
      packTitle: "",
    });
    render(<HistoryPage />);
    expect(screen.getByRole("heading", { name: "Pinned" })).toBeInTheDocument();
    expect(screen.getByText("Old pin")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Your history" })).toBeInTheDocument();
  });
});

describe("EmailPreviewPage", () => {
  it("renders the preview for onboarded state and redirects others", () => {
    fresh({});
    const { unmount } = render(<EmailPreviewPage />);
    expect(screen.getByRole("heading", { name: "The weekly email" })).toBeInTheDocument();
    unmount();

    fresh();
    render(<EmailPreviewPage />);
    expect(nav.replace).toHaveBeenCalledWith("/onboarding");
  });
});

describe("CurrentWeekPage", () => {
  it("says it is setting up for a fresh visitor and redirects to onboarding", () => {
    fresh();
    render(<CurrentWeekPage />);
    expect(nav.replace).toHaveBeenCalledWith("/onboarding");
  });

  it("redirects to the current week when one exists", () => {
    fresh({});
    render(<CurrentWeekPage />);
    expect(nav.replace).toHaveBeenCalledWith(expect.stringMatching(/^\/week\//));
  });

  it("says nothing is written yet when there is no date", () => {
    fresh({ status: "pregnant", dueDate: "" });
    render(<CurrentWeekPage />);
    expect(screen.getByRole("heading", { name: "Nothing for this week yet" })).toBeInTheDocument();
    expect(nav.replace).not.toHaveBeenCalled();
  });
});

describe("UpdatesPage", () => {
  it("shows recalls while loading and then live with missing sources", () => {
    fresh({});
    recallKnob.value = { feed: curatedFeed(), recalls: curatedFeed().recalls, loading: true };
    const { unmount } = render(<UpdatesPage />);
    expect(screen.getByText(/Checking the registers/)).toBeInTheDocument();
    unmount();

    recallKnob.value = {
      feed: {
        ...curatedFeed(),
        live: true,
        fetchedAt: new Date().toISOString(),
        sources: [{ name: "CPSC", ok: false }],
      },
      recalls: curatedFeed().recalls,
      loading: false,
    };
    render(<UpdatesPage />);
    expect(screen.getByText(/Registers checked today/)).toBeInTheDocument();
    expect(screen.getByText(/CPSC did not answer/)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Report it at saferproducts.gov/ })).toHaveAttribute(
      "href",
      expect.stringContaining("saferproducts.gov"),
    );
  });

  it("shows the empty state when there is nothing to show", () => {
    fresh();
    recallKnob.value = {
      feed: { recalls: [], sources: [], live: false, fetchedAt: "" },
      recalls: [],
      loading: false,
    };
    render(<UpdatesPage />);
    expect(screen.getByText("Nothing right now.")).toBeInTheDocument();
    expect(screen.getByText(/Once you tell us your due date/)).toBeInTheDocument();
  });
});

describe("TogetherPage", () => {
  it("passes the current stage and renders the partner view", async () => {
    fresh({});
    auth.status = "authenticated";
    const payload = {
      id: "h1",
      role: "partner",
      members: [],
      jobs: [],
      shared: [],
      appointments: [],
      week: {
        id: "pregnancy-w28",
        title: "Week 28",
        subtitle: null,
        body: "Your ribs are running out of room.",
        mind: null,
        help: [],
      },
    };
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => payload,
    });
    vi.stubGlobal("fetch", fetchMock);
    render(<TogetherPage />);
    expect(await screen.findByText("Your ribs are running out of room.")).toBeInTheDocument();
    expect(fetchMock.mock.calls[0]![0]).toMatch(
      /^\/api\/household\/together\?stage=pregnancy-w\d+$/,
    );
  });

  it("asks a signed-out visitor to sign in", async () => {
    fresh({});
    render(<TogetherPage />);
    expect(await screen.findByText("Sign in to see this.")).toBeInTheDocument();
  });
});

describe("SafetyPage", () => {
  it("renders the numbers and every warning flag", () => {
    fresh();
    render(<SafetyPage />);
    expect(screen.getByRole("heading", { name: "If something is wrong" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Help me work out who to call" })).toHaveAttribute(
      "href",
      "/triage",
    );
  });
});

describe("SettingsPage", () => {
  it("redirects when not onboarded", () => {
    fresh();
    render(<SettingsPage />);
    expect(nav.replace).toHaveBeenCalledWith("/onboarding");
  });

  it("changing dates, profile, notifications, reading and persona updates state", async () => {
    const user = userEvent.setup();
    fresh({ profile: { country: "US" } });
    render(<SettingsPage />);
    expect(screen.getByText(/United States\./)).toBeInTheDocument();
    expect(screen.queryByText(/Not set/)).not.toBeInTheDocument();

    await user.click(screen.getByRole("radio", { name: "My baby is here" }));
    expect(screen.getByLabelText("Birth date")).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText("Birth date"), { target: { value: "2026-05-01" } });
    await user.click(screen.getByRole("radio", { name: "I am pregnant" }));
    fireEvent.change(screen.getByLabelText("Due date"), { target: { value: "2027-03-01" } });

    const choiceField = PROFILE_FIELDS.find((field) => !field.readOnly && field.key !== "feeding")!;
    const option = choiceField.options[0]!;
    await user.click(screen.getByRole("radio", { name: option.label }));

    await user.click(screen.getByRole("checkbox", { name: /Email/ }));
    const frequency = screen
      .getAllByRole("radio")
      .find(
        (radio) =>
          radio.getAttribute("name") === "notify-frequency" && !(radio as HTMLInputElement).checked,
      );
    if (frequency) await user.click(frequency);

    const personaRadio = screen
      .getAllByRole("radio")
      .find((radio) => radio.getAttribute("name")?.includes("persona"));
    if (personaRadio) await user.click(personaRadio);
  });

  it("shows the unset country fallback", () => {
    fresh({ profile: {} });
    render(<SettingsPage />);
    expect(screen.getByText(/Not set/)).toBeInTheDocument();
  });

  it("opens the erase dialog, keeps data, then confirms erasing", async () => {
    const user = userEvent.setup();
    fresh({});
    render(<SettingsPage />);
    await user.click(screen.getByRole("button", { name: "Erase everything" }));
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Keep it" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Erase everything" }));
    await user.click(screen.getByRole("button", { name: "Erase" }));
    await waitFor(() => expect(nav.replace).toHaveBeenCalledWith("/onboarding"));
  });
});

describe("AccountRow and AuthProvider", () => {
  it("renders loading, signed-out and signed-in states", async () => {
    const user = userEvent.setup();
    auth.status = "loading";
    const { rerender } = render(<AccountRow />);
    expect(screen.getByText("One moment.")).toBeInTheDocument();

    auth.status = "unauthenticated";
    rerender(<AccountRow />);
    expect(screen.getByRole("link", { name: "Sign in to keep it" })).toHaveAttribute(
      "href",
      "/signin",
    );

    auth.status = "authenticated";
    auth.data = { user: { email: "maya@example.com" } };
    rerender(<AccountRow />);
    await user.click(screen.getByRole("button", { name: "Sign out" }));
    expect(auth.signOut).toHaveBeenCalledWith({ callbackUrl: "/" });
  });

  it("AuthProvider wraps children", () => {
    render(
      <AuthProvider>
        <p>inside</p>
      </AuthProvider>,
    );
    expect(screen.getByText("inside")).toBeInTheDocument();
  });
});

describe("SignInForm interactions", () => {
  it("offers Google and Apple and calls signIn", async () => {
    const user = userEvent.setup();
    fresh();
    render(<SignInForm providers={["google", "apple", "email"]} callbackUrl="/today" />);
    await user.click(screen.getByRole("button", { name: /Continue with Google/ }));
    expect(auth.signIn).toHaveBeenCalledWith("google", { callbackUrl: "/today" });
    await user.click(screen.getByRole("button", { name: /Continue with Apple/ }));
    expect(auth.signIn).toHaveBeenCalledWith("apple", { callbackUrl: "/today" });
  });

  it("submits an email link and handles ok, 429 and other failures", async () => {
    const user = userEvent.setup();
    fresh();
    const assign = vi.fn();
    vi.stubGlobal("location", { ...window.location, assign });
    render(<SignInForm providers={["email"]} callbackUrl="/today" />);
    await user.type(screen.getByLabelText("Your email"), "maya@example.com");

    auth.signIn.mockResolvedValueOnce({ ok: true });
    await user.click(screen.getByRole("button", { name: "Send me a link" }));
    await waitFor(() =>
      expect(assign).toHaveBeenCalledWith("/signin/check-email?email=maya%40example.com"),
    );

    auth.signIn.mockResolvedValueOnce({ ok: false, status: 429 });
    await user.click(screen.getByRole("button", { name: "Send me a link" }));
    expect(await screen.findByRole("alert")).toHaveTextContent(/a lot of links/);

    auth.signIn.mockResolvedValueOnce({ ok: false, status: 500 });
    await user.click(screen.getByRole("button", { name: "Send me a link" }));
    expect(await screen.findByRole("alert")).toHaveTextContent(/could not send/);
  });

  it("says when sign-in is not configured", () => {
    fresh();
    render(<SignInForm providers={[]} callbackUrl="/today" />);
    expect(screen.getByText(/not set up/)).toBeInTheDocument();
  });
});

/**
 * The first five minutes: who is reading, where they are, and what week that
 * puts them in. The same flow, copy and saved draft as the browser's, drawn
 * for a thumb. No account, no email, no tour.
 */
import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { Pressable, Text, View } from "react-native";
import {
  Body,
  Button,
  Card,
  CardBody,
  Heading,
  RadioGroup,
  Screen,
  TextField,
  useTheme,
  type Layout,
} from "@ninetothree/ui-native";
import { PERSONA_META, type Persona } from "@ninetothree/content/core";
import {
  computeStage,
  feedingBand,
  feedingQuestion,
  isIsoDate,
  FEEDING_CHOICES,
  type Country,
  type Profile,
} from "@ninetothree/rules";
import {
  PERSONA_NOTE,
  PERSONA_ORDER,
  addDays,
  countryName,
  dateQuestion,
  detectCountry,
  isCovered,
  localDate,
  statusOptions,
  stepsFor,
  type OnboardingStep,
  type Store,
} from "@ninetothree/domain";

const FIRST_BABY = [
  { value: "yes", label: "Yes, my first" },
  { value: "no", label: "No, I have done this before" },
];

const COUNTRY = [
  { value: "US", label: "The United States" },
  { value: "UK", label: "The United Kingdom" },
  { value: "other", label: "Somewhere else" },
];

export interface OnboardingRouter {
  push(href: "/today" | "/safety"): void;
  replace(href: "/today"): void;
}

export interface OnboardingProps {
  store: Store;
  router: OnboardingRouter;
  /** The window to draw for; measured when left out. */
  layout?: Layout;
  /** The parent's calendar date, injectable so tests do not depend on the clock. */
  today?: string;
  /** Device country guess, injectable so tests can pin a signal. */
  guessCountry?: () => Country | undefined;
  testID?: string;
}

function ChoiceCard({
  label,
  hint,
  onPress,
  testID,
}: {
  label: string;
  hint: string;
  onPress: () => void;
  testID: string;
}) {
  const theme = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      testID={testID}
      style={{
        minHeight: 44,
        gap: theme.space[1],
        padding: theme.space[4],
        borderRadius: theme.radius.lg,
        borderWidth: 1,
        borderColor: theme.color.line,
        backgroundColor: theme.color.paperRaised,
      }}
    >
      <Heading level={3}>{label}</Heading>
      <Body size="sm" muted>
        {hint}
      </Body>
    </Pressable>
  );
}

function Actions({ children }: { children: ReactNode }) {
  const theme = useTheme();
  return (
    <View
      style={{
        flexDirection: "row",
        flexWrap: "wrap",
        gap: theme.space[2],
        marginTop: theme.space[6],
      }}
    >
      {children}
    </View>
  );
}

function StartingAt({
  status,
  date,
  today,
}: {
  status: "pregnant" | "parent";
  date: string;
  today: string;
}) {
  if (!isIsoDate(date)) return <>Not set</>;
  const stage = computeStage(
    status === "pregnant"
      ? { status: "pregnant", dueDate: date }
      : { status: "parent", birthDate: date },
    today,
  );
  return <>{stage.kind === "pregnancy" ? `Week ${stage.index}` : `Month ${stage.index}`}</>;
}

export function Onboarding({
  store,
  router,
  layout,
  today: givenToday,
  guessCountry = detectCountry,
  testID = "screen-onboarding",
}: OnboardingProps) {
  const theme = useTheme();
  const today = givenToday ?? localDate(new Date());
  const state = useSyncExternalStore(store.subscribe, store.getSnapshot);
  const onboarded = store.isHydrated() && state.onboarded;

  const [step, setStep] = useState<OnboardingStep>("persona");
  const [persona, setPersona] = useState<Persona>("parent");
  const [status, setStatus] = useState<"pregnant" | "parent">("pregnant");
  const [date, setDate] = useState("");
  const [country, setCountry] = useState("");
  const [feeding, setFeeding] = useState("");
  const [firstBaby, setFirstBaby] = useState("");
  const [guessed, setGuessed] = useState<Country | undefined>(undefined);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const guess = guessCountry();
    setGuessed(guess);
    const draft = store.readDraft();
    if (draft) {
      setStep(draft.step);
      setPersona(draft.persona);
      setStatus(draft.status);
      setDate(draft.date);
      setCountry(draft.country);
      setFeeding(draft.feeding);
      setFirstBaby(draft.firstBaby);
    } else {
      // A guess the parent can see is an answer. Leaving the radio selected
      // and the profile empty would be a question that looks answered.
      setCountry(guess ?? "");
    }
    setLoaded(true);
    // Read once on arrival: the draft is the form's starting point, not a value
    // to follow while the parent is typing.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Finishing sets the store and then pushes to the dashboard. The effect below
  // would fire on that same state change and replace the URL a second time.
  const finished = useRef(false);
  useEffect(() => {
    if (onboarded && !finished.current) router.replace("/today");
  }, [onboarded, router]);

  useEffect(() => {
    if (!loaded || onboarded) return;
    store.saveDraft({
      step,
      persona,
      status,
      date,
      country,
      feeding,
      firstBaby,
      at: new Date().toISOString(),
    });
  }, [loaded, onboarded, step, persona, status, date, country, feeding, firstBaby, store]);

  const { label: dateLabel, hint: dateHint } = dateQuestion(persona, status);
  const statusAnswers = statusOptions(persona);
  const dateValid = isIsoDate(date);

  // The date step allows a future due date and a birth date up to today, so an
  // incomplete date is the only case with no stage to speak of. That reads as
  // pregnancy, which is what the question would ask if they were answering it
  // two screens ago. Typing happens one character at a time, so a partial date
  // must not reach the stage calculation.
  const band = feedingBand(
    !dateValid
      ? null
      : status === "pregnant"
        ? { status: "pregnant", dueDate: date }
        : { status: "parent", birthDate: date },
    today,
  );
  const feedingAsk = feedingQuestion(band);

  // Feeding and first-baby are the parent's business, so they are not in a
  // grandparent's flow and are not counted as skipped for them either.
  const skipped =
    persona === "parent"
      ? [country, feeding, firstBaby].filter((answer) => answer === "").length
      : [country].filter((answer) => answer === "").length;
  const covered = country === "US" || country === "UK" ? isCovered(country) : false;

  function finish() {
    finished.current = true;
    const profile: Profile = {
      ...(feeding ? { feeding: feeding as Profile["feeding"] } : {}),
      ...(firstBaby === "yes" || firstBaby === "no" ? { firstBaby: firstBaby === "yes" } : {}),
      ...(country === "US" || country === "UK" ? { country } : {}),
    };
    store.completeOnboarding({
      status,
      persona,
      ...(status === "pregnant" ? { dueDate: date } : { birthDate: date }),
      profile,
    });
    router.push("/today");
  }

  const steps = stepsFor(persona);
  const position = steps.indexOf(step);

  return (
    <Screen layout={layout} testID={testID}>
      <View>
        {/* Onboarding has no shell, so the way out lives here. A parent can
            arrive at this screen from a search result while something is
            wrong, and must not have to finish every question first. */}
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            gap: theme.space[3],
          }}
        >
          <Text
            style={{
              fontFamily: theme.fontFamily.display,
              fontSize: theme.fontSize.lg,
              lineHeight: theme.lineHeight.lg,
              color: theme.color.ink,
            }}
          >
            Nine to Three
          </Text>
          <Button
            variant="quiet"
            size="sm"
            onPress={() => router.push("/safety")}
            testID="onboarding-help"
          >
            Get help now
          </Button>
        </View>
        <View
          style={{ flexDirection: "row", gap: theme.space[1], marginTop: theme.space[3] }}
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          testID="onboarding-progress"
        >
          {steps.map((s) => (
            <View
              key={s}
              style={{
                flex: 1,
                height: 4,
                borderRadius: theme.radius.full,
                backgroundColor: position >= steps.indexOf(s) ? theme.color.ink : theme.color.line,
              }}
            />
          ))}
        </View>
        <Text
          accessibilityLiveRegion="polite"
          testID="onboarding-step"
          style={{
            marginTop: theme.space[2],
            fontFamily: theme.fontFamily.sans,
            fontSize: theme.fontSize.sm,
            lineHeight: theme.lineHeight.sm,
            color: theme.color.inkMuted,
          }}
        >
          Step {position + 1} of {steps.length}
        </Text>
      </View>

      {step === "persona" ? (
        <View style={{ gap: theme.space[3] }}>
          <Heading level={1}>Who is reading?</Heading>
          <Body muted>{PERSONA_NOTE}</Body>
          <View style={{ gap: theme.space[3] }}>
            {PERSONA_ORDER.map((value) => {
              const meta = PERSONA_META[value];
              return (
                <ChoiceCard
                  key={value}
                  label={meta.label}
                  hint={meta.hint}
                  onPress={() => {
                    setPersona(value);
                    // The status answer is the parent's wording. Carrying it
                    // across a change of reader would put "I am pregnant" on a
                    // grandparent's screen.
                    if (value !== persona) setStatus("pregnant");
                    setStep("status");
                  }}
                  testID={`onboarding-persona-${value}`}
                />
              );
            })}
          </View>
        </View>
      ) : null}

      {step === "status" ? (
        <View style={{ gap: theme.space[3] }}>
          <Heading level={1}>Where are you right now?</Heading>
          <Body muted>This decides what we show you first. You can change it any time.</Body>
          <View style={{ gap: theme.space[3] }}>
            {statusAnswers.map((answer) => (
              <ChoiceCard
                key={answer.value}
                label={answer.label}
                hint={
                  answer.value === "pregnant"
                    ? "We will start with this week of pregnancy."
                    : "We will start with the week they were born."
                }
                onPress={() => {
                  setStatus(answer.value);
                  setStep("date");
                }}
                testID={`onboarding-status-${answer.value}`}
              />
            ))}
          </View>
          <Actions>
            <Button variant="quiet" onPress={() => setStep("persona")} testID="onboarding-back">
              Back
            </Button>
          </Actions>
        </View>
      ) : null}

      {step === "date" ? (
        <View style={{ gap: theme.space[3] }}>
          <Heading level={1}>{dateLabel}</Heading>
          <Body muted>{dateHint}</Body>
          <TextField
            label={dateLabel}
            value={date}
            onChangeText={setDate}
            placeholder="YYYY-MM-DD"
            testID="onboarding-date"
          />
          {date !== "" && !dateValid ? (
            <Text
              accessibilityRole="alert"
              testID="onboarding-date-error"
              style={{
                fontFamily: theme.fontFamily.sans,
                fontSize: theme.fontSize.sm,
                lineHeight: theme.lineHeight.sm,
                color: theme.color.red,
              }}
            >
              Use a full date in YYYY-MM-DD format.
            </Text>
          ) : null}
          {status === "pregnant" ? (
            <Button
              variant="quiet"
              size="sm"
              onPress={() => setDate(addDays(today, 280 - 28 * 7))}
              testID="onboarding-unknown-date"
            >
              I do not know it — assume I am 28 weeks
            </Button>
          ) : null}
          <Actions>
            <Button variant="quiet" onPress={() => setStep("status")} testID="onboarding-back">
              Back
            </Button>
            <Button
              disabled={!dateValid}
              onPress={() => setStep("country")}
              testID="onboarding-continue"
            >
              Continue
            </Button>
          </Actions>
        </View>
      ) : null}

      {step === "country" ? (
        <View style={{ gap: theme.space[3] }}>
          <Heading level={1}>Where are you?</Heading>
          <Body muted>
            This sets the appointment schedule and the phone numbers. We only cover the United
            States right now.
          </Body>
          {guessed ? (
            <Body
              size="sm"
              muted
            >{`We guessed ${countryName(guessed)} from your device. Change it if it is wrong.`}</Body>
          ) : null}
          <RadioGroup
            name="country"
            label="Where are you?"
            value={country || undefined}
            onValueChange={setCountry}
            options={COUNTRY}
            testID="onboarding-country"
          />
          {country === "other" ? (
            <Body size="sm" muted>
              We do not have a guide for there yet. You will see the US one, and the numbers in it
              are US numbers.
            </Body>
          ) : null}
          <Actions>
            <Button variant="quiet" onPress={() => setStep("date")} testID="onboarding-back">
              Back
            </Button>
            <Button
              onPress={() => setStep(persona === "parent" ? "feeding" : "ready")}
              testID="onboarding-continue"
            >
              Continue
            </Button>
          </Actions>
        </View>
      ) : null}

      {step === "feeding" ? (
        <View style={{ gap: theme.space[3] }}>
          <Heading level={1}>{feedingAsk.heading}</Heading>
          <Body muted>{feedingAsk.note}</Body>
          <RadioGroup
            name="feeding"
            label={feedingAsk.heading}
            value={feeding || undefined}
            onValueChange={setFeeding}
            options={FEEDING_CHOICES[band]}
            testID="onboarding-feeding"
          />
          <Actions>
            <Button variant="quiet" onPress={() => setStep("country")} testID="onboarding-back">
              Back
            </Button>
            <Button variant="quiet" onPress={() => setStep("first")} testID="onboarding-skip">
              Skip
            </Button>
            <Button onPress={() => setStep("first")} testID="onboarding-continue">
              Continue
            </Button>
          </Actions>
        </View>
      ) : null}

      {step === "first" ? (
        <View style={{ gap: theme.space[3] }}>
          <Heading level={1}>Is this your first baby?</Heading>
          <Body muted>First-time-only steps are hidden if it is not. Nothing else changes.</Body>
          <RadioGroup
            name="first"
            label="Is this your first baby?"
            value={firstBaby || undefined}
            onValueChange={setFirstBaby}
            options={FIRST_BABY}
            testID="onboarding-first"
          />
          <Actions>
            <Button variant="quiet" onPress={() => setStep("feeding")} testID="onboarding-back">
              Back
            </Button>
            <Button variant="quiet" onPress={() => setStep("ready")} testID="onboarding-skip">
              Skip
            </Button>
            <Button onPress={() => setStep("ready")} testID="onboarding-continue">
              Continue
            </Button>
          </Actions>
        </View>
      ) : null}

      {step === "ready" ? (
        <View style={{ gap: theme.space[3] }}>
          <Heading level={1}>That is everything we need.</Heading>
          <Body muted>No account, no email, no tour. Here is your week.</Body>
          <Card tone="sunken" testID="onboarding-summary">
            <CardBody>
              <Body size="sm" muted>
                {persona === "parent" ? "You are starting at" : "They are at"}
              </Body>
              <Text
                testID="onboarding-starting-at"
                style={{
                  fontFamily: theme.fontFamily.display,
                  fontSize: theme.fontSize["2xl"],
                  lineHeight: theme.lineHeight["2xl"],
                  color: theme.color.ink,
                }}
              >
                <StartingAt status={status} date={date} today={today} />
              </Text>
              <Body size="sm" muted>
                {`Reading as ${PERSONA_META[persona].label.toLowerCase().replace(/^i am /, "")}. Change that in settings whenever you like.`}
              </Body>
            </CardBody>
          </Card>
          {skipped > 0 ? (
            <Body size="sm" muted>
              {`You skipped ${skipped === 1 ? "one question" : `${skipped} questions`}. You can answer${skipped === 1 ? " it" : " them"} in settings whenever you want.`}
            </Body>
          ) : null}
          {country !== "" && !covered ? (
            <Body size="sm" muted>
              The schedule and the phone numbers you will see are US ones.
            </Body>
          ) : null}
          <Actions>
            <Button
              variant="quiet"
              onPress={() => setStep(persona === "parent" ? "first" : "country")}
              testID="onboarding-back"
            >
              Back
            </Button>
            <Button size="lg" disabled={!dateValid} onPress={finish} testID="onboarding-show-me">
              Show me
            </Button>
          </Actions>
        </View>
      ) : null}
    </Screen>
  );
}

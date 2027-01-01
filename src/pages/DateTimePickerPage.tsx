import { useState } from "react";
import ExCodeBlock from "../lib/components/CodeBlock/ExCodeBlock";
import ExDateTimePicker from "../lib/components/DateTimePicker/ExDateTimePicker";
import ExCanvas from "../shared/components/ExCanvas";
import type { OnThisPage } from "../shared/documentation/OnThisPageDocumentation";
import PageContent from "../shared/documentation/PageContent";

const section: OnThisPage[] = [
  { name: "Introduction", link: "#intro" },
  { name: "Basic Usage", link: "#basic-usage" },
  { name: "Limits", link: "#limits" },
  { name: "Size & State", link: "#size-state" },
];

export default function DateTimePickerPage() {
  const [value, setValue] = useState("");
  return (
    <PageContent section={section}>
      <div className="flex flex-col gap-15">
        <section id="intro" className="grid gap-2 section-anchor">
          <h2 className="text-3xl font-semibold">Date Time Picker</h2>
          <p>
            A date and a time in one field. Its value is local, as <code>YYYY-MM-DDTHH:mm</code>, the same as{" "}
            <code>&lt;input type="datetime-local"&gt;</code>.
          </p>
        </section>

        <section id="basic-usage" className="grid gap-5 section-anchor">
          <div>
            <h3 className="text-2xl font-semibold">Basic Usage</h3>
            <p className="text-muted">
              <code>onChange</code> gets a value once both the date and the time are chosen, and an empty string when the date is cleared.
            </p>
          </div>
          <ExCanvas>
            <div className="grid max-w-80 gap-2">
              <ExDateTimePicker aria-label="Publish" value={value} onChange={setValue} />
              <p className="text-sm text-muted">{value || "Nothing chosen"}</p>
            </div>
          </ExCanvas>
          <ExCodeBlock language="tsx">{`const [value, setValue] = useState("");

<ExDateTimePicker aria-label="Publish" value={value} onChange={setValue} />`}</ExCodeBlock>
        </section>

        <section id="limits" className="grid gap-5 section-anchor">
          <div>
            <h3 className="text-2xl font-semibold">Limits</h3>
            <p className="text-muted">
              Days outside <code>min</code> and <code>max</code> cannot be chosen. A time outside them on the first or last day shows the error
              state, so check the value before you save it.
            </p>
          </div>
          <ExCanvas>
            <div className="max-w-80">
              <ExDateTimePicker aria-label="Meeting" min="2027-01-10T09:00" max="2027-01-20T17:00" defaultValue="2027-01-10T08:00" />
            </div>
          </ExCanvas>
          <ExCodeBlock language="tsx">{`<ExDateTimePicker min="2027-01-10T09:00" max="2027-01-20T17:00" />`}</ExCodeBlock>
        </section>

        <section id="size-state" className="grid gap-5 section-anchor">
          <div>
            <h3 className="text-2xl font-semibold">Size & State</h3>
            <p className="text-muted">It takes the sizes, radius and states of the other fields.</p>
          </div>
          <ExCanvas>
            <div className="grid max-w-80 gap-3">
              {(["xs", "sm", "md", "lg"] as const).map((size) => (
                <ExDateTimePicker key={size} size={size} aria-label={`Size ${size}`} />
              ))}
              <ExDateTimePicker state="success" aria-label="Success" />
              <ExDateTimePicker state="error" aria-label="Error" />
              <ExDateTimePicker disabled aria-label="Disabled" />
            </div>
          </ExCanvas>
          <ExCodeBlock language="tsx">{`<ExDateTimePicker size="sm" />
<ExDateTimePicker state="error" />
<ExDateTimePicker disabled />`}</ExCodeBlock>
        </section>
      </div>
    </PageContent>
  );
}

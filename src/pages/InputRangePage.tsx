import ExInputRange from "@/lib/components/InputRange/ExInputRange";
import { OnThisPage } from "@/shared/documentation/OnThisPageDocumentation";
import PageContent from "@/shared/documentation/PageContent";
import { Volume2 } from "lucide-react";

export default function InputRangePage() {
  const section: OnThisPage[] = [
    { name: "Introduction", link: "#intro" },
    { name: "Basic Usage", link: "#basic-usage" },
  ];
  return (
    <PageContent section={section}>
      <div className="w-full">
        <h1>Input Range</h1>
        <div className="grid gap-5">
          <ExInputRange aria-label="Volume" disabled size="sm" showLabels />
          <ExInputRange aria-label="Volume" disabled size="md" showLabels />
          <ExInputRange aria-label="Volume" disabled color="danger" size="lg" showLabels />
          <ExInputRange aria-label="Volume" defaultValue={50} thumbContent={<Volume2 size={10} strokeWidth={2.5} />} />
          <ExInputRange aria-label="Volume" defaultValue={50} thumbContent={<span className="text-[9px] font-bold"> + </span>} />
          <ExInputRange aria-label="Volume" orientation="vertical" defaultValue={50} className="h-40" thumbContent="+" showLabels />
          <ExInputRange aria-label="Volume" showLabels labels={["Low", "Medium", "High"]} defaultValue={50} onChange={(value) => console.log(value)} />
        </div>
      </div>
    </PageContent>
  );
}

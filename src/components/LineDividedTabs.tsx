import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

interface TabsUnderlineDemoProps {
  tabContent: { name: string; value: string; content: React.ReactNode }[];
}

const LineDividedTabs = ({ tabContent }: TabsUnderlineDemoProps) => {
  return (
    <div className="w-full max-w-md">
      <Tabs defaultValue="explore" className="gap-4">
        <TabsList className="w-full flex justify-evenly items-center bg-background rounded-none border-b p-0">
          {tabContent.map((tab) => (
            <TabsTrigger
              key={tab.value}
              value={tab.value}
              className="w-full bg-background data-[state=active]:border-neutral-400 dark:data-[state=active]:border-primary h-full rounded-none border-0 border-b-2 border-transparent data-[state=active]:shadow-none"
            >
              {tab.name}
            </TabsTrigger>
          ))}
        </TabsList>

        {tabContent.map((tab) => (
          <TabsContent key={tab.value} value={tab.value}>
            <p className="text-muted-foreground text-sm">{tab.content}</p>
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
};

export default LineDividedTabs;

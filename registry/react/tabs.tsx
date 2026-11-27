import * as React from "react";
import * as TabsPrimitive from "@radix-ui/react-tabs";

export interface TabsProps extends TabsPrimitive.TabsProps {
  size?: "xs" | "sm" | "md" | "lg" | "xl";
}

export function Tabs({ size = "md", className = "", ...props }: TabsProps) {
  return <TabsPrimitive.Root className={`ui-tabs ${className}`.trim()} data-size={size} {...props} />;
}

export function TabsList({ className = "", ...props }: TabsPrimitive.TabsListProps) {
  return <TabsPrimitive.List className={`ui-tabs-list ${className}`.trim()} {...props} />;
}

export function TabsTrigger({ className = "", ...props }: TabsPrimitive.TabsTriggerProps) {
  return <TabsPrimitive.Trigger className={`ui-tabs-trigger ${className}`.trim()} {...props} />;
}

export function TabsContent({ className = "", ...props }: TabsPrimitive.TabsContentProps) {
  return <TabsPrimitive.Content className={`ui-tabs-panel ${className}`.trim()} {...props} />;
}

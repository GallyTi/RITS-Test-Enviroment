// src/components/lexical-editor/DropDown.tsx
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { ReactNode } from "react";

export default function DropDown({
    buttonLabel,
    children,
}: {
    buttonLabel: ReactNode;
    children: ReactNode;
}) {
    return (
        <Popover>
            <PopoverTrigger asChild>
                <Button variant="ghost" size="sm">{buttonLabel}</Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-2">
                {children}
            </PopoverContent>
        </Popover>
    );
}
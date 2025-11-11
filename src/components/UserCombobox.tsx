// src/components/UserCombobox.tsx
'use client';

import * as React from 'react';
import { Check, ChevronsUpDown } from 'lucide-react';

import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { UserProfile } from '@/types';

interface UserComboboxProps {
  profiles: UserProfile[];
  value: string;
  onValueChange: (value: string) => void;
}

export function UserCombobox({ profiles, value, onValueChange }: UserComboboxProps) {
  const [open, setOpen] = React.useState(false);

  // Vytvoríme zoznam, aby sme ho mohli použiť na vyhľadávanie a zobrazenie
  const profileOptions = profiles.map(p => ({
    value: p.full_name?.toLowerCase() || '',
    label: p.full_name || 'Unnamed User',
    id: p.id,
  }));

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className="w-full justify-between"
        >
          {value || 'Select a user or type a name...'}
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[--radix-popover-trigger-width] p-0">
        <Command>
          <CommandInput 
            placeholder="Search user..."
            value={value}
            onValueChange={onValueChange} // Umožní priame písanie a filtrovanie v reálnom čase
          />
          <CommandList>
            <CommandEmpty>No user found.</CommandEmpty>
            <CommandGroup>
              {profileOptions.map((option) => (
                <CommandItem
                  key={option.id}
                  value={option.label} // Hodnota pre Command
                  onSelect={(currentValue: string) => { // OPRAVA: Otypovanie parametra
                    // OPRAVA: Použitie správneho názvu funkcie
                    onValueChange(currentValue.toLowerCase() === value.toLowerCase() ? '' : option.label);
                    setOpen(false);
                  }}
                >
                  <Check
                    className={cn(
                      'mr-2 h-4 w-4',
                      value.toLowerCase() === option.value ? 'opacity-100' : 'opacity-0'
                    )}
                  />
                  {option.label}
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
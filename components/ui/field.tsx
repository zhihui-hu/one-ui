"use client";

import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import {
  useController,
  type ControllerFieldState,
  type ControllerRenderProps,
  type FieldPath,
  type FieldValues,
  type UseControllerProps,
} from "react-hook-form";
import { cn } from "@/lib/utils";
import { Separator } from "@/components/ui/separator";

function Label({ className, ...props }: React.ComponentProps<"label">) {
  return (
    <label
      data-slot="label"
      className={cn(
        "flex items-center gap-2 text-sm leading-none font-medium select-none group-data-[disabled=true]:pointer-events-none group-data-[disabled=true]:opacity-50 peer-disabled:cursor-not-allowed peer-disabled:opacity-50",
        className,
      )}
      {...props}
    />
  );
}

function FieldSet({ className, ...props }: React.ComponentProps<"fieldset">) {
  return (
    <fieldset
      data-slot="field-set"
      className={cn(
        "flex flex-col gap-6 has-[>[data-slot=checkbox-group]]:gap-3 has-[>[data-slot=radio-group]]:gap-3",
        className,
      )}
      {...props}
    />
  );
}

function FieldLegend({
  className,
  variant = "legend",
  ...props
}: React.ComponentProps<"legend"> & { variant?: "legend" | "label" }) {
  return (
    <legend
      data-slot="field-legend"
      data-variant={variant}
      className={cn(
        "mb-3 font-medium data-[variant=label]:text-sm data-[variant=legend]:text-base",
        className,
      )}
      {...props}
    />
  );
}

function FieldGroup({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="field-group"
      className={cn(
        "group/field-group @container/field-group flex w-full flex-col gap-7 data-[slot=checkbox-group]:gap-3 [&>[data-slot=field-group]]:gap-4",
        className,
      )}
      {...props}
    />
  );
}

const fieldVariants = cva(
  "group/field flex w-full gap-3 data-[invalid=true]:text-destructive",
  {
    variants: {
      orientation: {
        vertical: "flex-col [&>*]:w-full [&>.sr-only]:w-auto",
        horizontal:
          "flex-row items-center [&>[data-slot=field-label]]:flex-auto has-[>[data-slot=field-content]]:items-start",
        responsive:
          "flex-col @md/field-group:flex-row @md/field-group:items-center [&>*]:w-full @md/field-group:[&>*]:w-auto [&>.sr-only]:w-auto @md/field-group:[&>[data-slot=field-label]]:flex-auto",
      },
    },
    defaultVariants: {
      orientation: "vertical",
    },
  },
);

function Field({
  className,
  orientation = "vertical",
  ...props
}: React.ComponentProps<"div"> & VariantProps<typeof fieldVariants>) {
  return (
    <div
      role="group"
      data-slot="field"
      data-orientation={orientation}
      className={cn(fieldVariants({ orientation }), className)}
      {...props}
    />
  );
}

function FieldContent({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="field-content"
      className={cn(
        "group/field-content flex flex-1 flex-col gap-1.5 leading-snug",
        className,
      )}
      {...props}
    />
  );
}

function FieldLabel({
  className,
  ...props
}: React.ComponentProps<typeof Label>) {
  return (
    <Label
      data-slot="field-label"
      className={cn(
        "group/field-label peer/field-label flex w-fit gap-2 leading-snug group-data-[disabled=true]/field:opacity-50",
        className,
      )}
      {...props}
    />
  );
}

function FieldTitle({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="field-label"
      className={cn(
        "flex w-fit items-center gap-2 text-sm leading-snug font-medium group-data-[disabled=true]/field:opacity-50",
        className,
      )}
      {...props}
    />
  );
}

function FieldDescription({ className, ...props }: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="field-description"
      className={cn(
        "text-sm leading-normal font-normal text-muted-foreground [&>a]:underline [&>a]:underline-offset-4 [&>a:hover]:text-primary",
        className,
      )}
      {...props}
    />
  );
}

function FieldSeparator({
  children,
  className,
  ...props
}: React.ComponentProps<"div"> & {
  children?: React.ReactNode;
}) {
  return (
    <div
      data-slot="field-separator"
      data-content={!!children}
      className={cn(
        "relative -my-2 h-5 text-sm group-data-[variant=outline]/field-group:-mb-2",
        className,
      )}
      {...props}
    >
      <Separator className="absolute inset-0 top-1/2" />
      {children ? (
        <span
          className="relative mx-auto block w-fit bg-background px-2 text-muted-foreground"
          data-slot="field-separator-content"
        >
          {children}
        </span>
      ) : null}
    </div>
  );
}

function FieldError({
  className,
  children,
  errors,
  ...props
}: React.ComponentProps<"div"> & {
  errors?: ReadonlyArray<{ message?: string } | undefined>;
}) {
  const content = React.useMemo(() => {
    if (children) return children;
    if (!errors?.length) return null;
    const messages = [...new Set(errors.map((error) => error?.message?.trim()).filter(Boolean))];
    if (!messages.length) return null;
    if (messages.length === 1) return messages[0];
    return (
      <ul className="ml-4 flex list-disc flex-col gap-1">
        {messages.map((message) => <li key={message}>{message}</li>)}
      </ul>
    );
  }, [children, errors]);

  if (!content) return null;

  return (
    <div
      role="alert"
      data-slot="field-error"
      className={cn("text-sm leading-snug font-normal text-destructive [overflow-wrap:anywhere]", className)}
      {...props}
    >
      {content}
    </div>
  );
}

export type FormFieldProps<
  TValues extends FieldValues,
  TName extends FieldPath<TValues>,
  TOutput = TValues,
> = UseControllerProps<TValues, TName, TOutput> &
  Omit<React.ComponentProps<typeof Field>, "children" | "defaultValue"> & {
    label: React.ReactNode;
    description?: React.ReactNode;
    render: (props: {
      field: ControllerRenderProps<TValues, TName> & {
        id: string;
        "aria-invalid": boolean;
        "aria-describedby"?: string;
      };
      fieldState: ControllerFieldState;
    }) => React.ReactNode;
  };

function FormField<
  TValues extends FieldValues,
  TName extends FieldPath<TValues>,
  TOutput = TValues,
>({
  control,
  name,
  rules,
  defaultValue,
  disabled,
  shouldUnregister,
  exact,
  label,
  description,
  render,
  orientation = "vertical",
  id,
  className,
  ...props
}: FormFieldProps<TValues, TName, TOutput>) {
  const generatedId = React.useId();
  const inputId = id ?? generatedId;
  const { field, fieldState } = useController<TValues, TName, TOutput>({
    control,
    name,
    rules,
    defaultValue,
    disabled,
    shouldUnregister,
    exact,
  });
  const { error, invalid } = fieldState;
  const errors: Array<{ message?: string } | undefined> = [error];
  for (const value of Object.values(error?.types ?? {}).flat()) {
    if (typeof value === "string") errors.push({ message: value });
  }
  const hintId = description ? `${inputId}-hint` : undefined;
  const errorId = errors.some((item) => item?.message?.trim()) ? `${inputId}-error` : undefined;
  const input = render({
    field: {
      ...field,
      id: inputId,
      "aria-invalid": invalid,
      "aria-describedby": [hintId, errorId].filter(Boolean).join(" ") || undefined,
    },
    fieldState,
  });
  const caption = <FieldLabel htmlFor={inputId}>{label}</FieldLabel>;

  return (
    <Field
      {...props}
      data-slot="form-field"
      orientation={orientation}
      data-invalid={invalid || undefined}
      data-disabled={field.disabled || undefined}
      className={cn("min-w-0 gap-2", className)}
    >
      {orientation === "horizontal" ? input : caption}
      <FieldContent className="min-w-0">
        {orientation === "horizontal" ? caption : input}
        {hintId && <FieldDescription id={hintId}>{description}</FieldDescription>}
        {errorId && <FieldError id={errorId} errors={errors} />}
      </FieldContent>
    </Field>
  );
}

export {
  Label,
  Field,
  FieldLabel,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLegend,
  FieldSeparator,
  FieldSet,
  FieldContent,
  FieldTitle,
  FormField,
};

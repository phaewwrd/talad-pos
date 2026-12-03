"use client";

import { CircleCheck, Printer } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useMoney } from "@/lib/format";

/** `id`/`orderNumber` are null while the order is still being saved. */
export type PlacedOrder = {
  id: string | null;
  orderNumber: string | null;
  total: string;
  paymentType: "Paid" | "Unpaid";
  changeAmount: string | null;
};

export function OrderSuccessDialog({
  order,
  onClose,
}: {
  order: PlacedOrder | null;
  onClose: () => void;
}) {
  const t = useTranslations("pos");
  const locale = useLocale();
  const money = useMoney();
  // While the order is still saving the dialog can't be dismissed, so the
  // cashier can't start the next order until this one is confirmed (or fails,
  // in which case the parent closes it and restores the cart).
  const saving = order !== null && order.id === null;
  return (
    <Dialog
      open={order !== null}
      onOpenChange={(v) => !v && !saving && onClose()}
    >
      <DialogContent
        className="rounded-3xl text-center sm:max-w-sm"
        showCloseButton={!saving}
      >
        {order && (
          <>
            <DialogHeader className="items-center">
              <CircleCheck className="size-14 text-success" aria-hidden />
              <DialogTitle className="text-xl">{t("orderPlaced")}</DialogTitle>
              <DialogDescription className="tabular-nums">
                {order.orderNumber ?? t("savingOrder")}
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-1 rounded-2xl bg-muted/60 p-4">
              <p className="text-muted-foreground text-sm">{t("total")}</p>
              <p className="font-bold text-2xl text-gold-text tabular-nums">
                {money(order.total)}
              </p>
              {order.changeAmount !== null && (
                <p className="font-semibold text-lg text-success tabular-nums">
                  {t("changeDue", { amount: money(order.changeAmount) })}
                </p>
              )}
              {order.paymentType === "Unpaid" && (
                <p className="text-sm text-warning">{t("unpaidNote")}</p>
              )}
            </div>
            <div className="grid gap-2">
              <Button
                variant="outline"
                className="h-12 rounded-full"
                disabled={order.id === null}
                onClick={() =>
                  window.open(
                    `/${locale}/receipt/${order.id}`,
                    "_blank",
                    "noopener",
                  )
                }
              >
                <Printer className="size-4" /> {t("printReceipt")}
              </Button>
              <Button
                className="h-12 rounded-full"
                onClick={onClose}
                disabled={saving}
                autoFocus
              >
                {saving ? t("savingOrder") : t("newOrder")}
              </Button>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}

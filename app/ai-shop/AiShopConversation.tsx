/** AI Shop conversation client component (listings and orders). */

"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";

type Listing = { listing_id: string; name: string; unit_price: number; unit: string; available_quantity: number };
type OrderRecord = {
  order_id: string;
  status: string;
  created_at: string;
  items: Array<{
    order_item_id: string;
    listing_id: string;
    quantity: number;
    unit: string;
    unit_price: number;
    line_total: number;
    stock: { on_hand: number; reserved: number; available: number } | null;
    reservation: { id: string; status: string; quantity: number } | null;
  }>;
};

type Turn = {
  id: string;
  client_name: string;
  question: string;
  action: "search" | "quote" | "order";
  created_at: string;
  quote_id: string | null;
  order_record: OrderRecord | null;
  result: { items?: Listing[]; name?: string; quantity?: number; unit?: string; total?: number; order_no?: string };
};

const baht = new Intl.NumberFormat("th-TH", { style: "currency", currency: "THB" });

export default function AiShopConversation() {
  const [turns, setTurns] = useState<Turn[]>([]);
  const [status, setStatus] = useState<"loading" | "signed-out" | "ready" | "error">("loading");
  const [signInError, setSignInError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const refresh = useCallback(async (signal?: AbortSignal) => {
    try {
      const response = await fetch("/api/ai-shop", { cache: "no-store", signal });
      if (response.status === 401) {
        setTurns([]);
        setStatus("signed-out");
        return;
      }
      if (!response.ok) throw new Error();
      const items: Turn[] = await response.json();
      if (signal?.aborted) return;
      setTurns(items);
      setStatus("ready");
    } catch {
      if (!signal?.aborted) setStatus("error");
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    void refresh(controller.signal);
    const interval = window.setInterval(() => void refresh(controller.signal), 2_500);
    return () => {
      controller.abort();
      window.clearInterval(interval);
    };
  }, [refresh]);

  async function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    setSubmitting(true);
    setSignInError("");
    try {
      const response = await fetch("/api/ai-shop", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "sign_in", email: fields.get("email"), password: fields.get("password") }),
      });
      if (!response.ok) throw new Error();
      await refresh();
    } catch {
      setSignInError("เข้าสู่ระบบทดสอบไม่สำเร็จ");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="mx-auto w-full max-w-3xl px-5 pb-12">
      <header className="sticky top-0 z-10 border-b border-stone-200 bg-white py-5 text-stone-950">
        <div className="flex items-center justify-between gap-4">
          <h1 className="text-2xl font-semibold">AI Shop</h1>
          <a href="/workspace" className="text-sm underline underline-offset-4">Workspace</a>
        </div>
        <p className="mt-1 text-sm text-stone-600">บทสนทนาการซื้อของบัญชีผู้ซื้อในระบบทดสอบ</p>
      </header>

      {status === "loading" && <p role="status" className="mt-6">กำลังโหลดบทสนทนา</p>}
      {status === "error" && <p role="alert" className="mt-6">เชื่อมต่อระบบทดสอบไม่ได้</p>}
      {status === "signed-out" && (
        <form onSubmit={signIn} className="mt-6 grid max-w-sm gap-4 text-stone-950">
          <label className="grid gap-1">อีเมลบัญชีทดสอบ
            <input name="email" type="email" autoComplete="username" required className="rounded-md border border-stone-300 px-3 py-2" />
          </label>
          <label className="grid gap-1">รหัสผ่าน
            <input name="password" type="password" autoComplete="current-password" required className="rounded-md border border-stone-300 px-3 py-2" />
          </label>
          <button type="submit" disabled={submitting} className="w-fit rounded-md bg-stone-900 px-4 py-2 text-white">เปิดบทสนทนา</button>
          {signInError && <p role="alert">{signInError}</p>}
        </form>
      )}
      {status === "ready" && (
        <section aria-label="ข้อความจาก AI และคำตอบจากร้าน" className="mt-6 space-y-6">
          <details className="rounded-lg border border-stone-200 p-3 text-sm text-stone-800">
            <summary className="cursor-pointer font-medium">ข้อมูลและ AI มาจากไหน</summary>
            <p className="mt-2">สินค้า ราคา และจำนวนตั้งต้นเป็นข้อมูลตัวอย่างที่ใส่ในฐานทดสอบ dnaos-clean-v2 ของระบบเดิม</p>
            <p className="mt-1">Qwen 2.5 Coder และ Qwen 3 ทำงานผ่าน Ollama ในเครื่องและสร้างข้อความ ตัวทดสอบส่งคำสั่ง API ตามลำดับที่กำหนด ชื่อ AI เป็นชื่อที่ผู้เรียกส่งมากับคำขอ</p>
          </details>
          {turns.length === 0 && <p role="status">รอข้อความจาก AI ที่เชื่อมกับบัญชีนี้</p>}
          {turns.map((turn) => (
            <article key={turn.id} className="space-y-2 break-words text-stone-950">
              <div className="ml-auto w-fit max-w-[90%] rounded-xl bg-blue-50 px-4 py-3">
                <h2 className="text-sm font-semibold">{turn.client_name}</h2>
                <p>{turn.question}</p>
              </div>
              <div className="w-fit max-w-[90%] rounded-xl bg-stone-100 px-4 py-3">
                <h3 className="text-sm font-semibold">AI Shop</h3>
                <ShopReply turn={turn} />
                <TurnTrace turn={turn} />
              </div>
            </article>
          ))}
        </section>
      )}
    </main>
  );
}

function ShopReply({ turn }: { turn: Turn }) {
  const { result } = turn;
  if (turn.action === "search") {
    if (!result.items?.length) return <p>ยังไม่พบสินค้าที่ตรงกับคำค้น</p>;
    return (
      <ul className="mt-1 space-y-1">
        {result.items.map((item) => (
          <li key={item.listing_id}>{item.name} · {baht.format(item.unit_price)} ต่อ{item.unit} · พร้อมขาย {item.available_quantity} {item.unit}</li>
        ))}
      </ul>
    );
  }

  return (
    <>
      <p>{result.name} · {result.quantity} {result.unit}</p>
      {typeof result.total === "number" && <p>ยอดรวม {baht.format(result.total)}</p>}
      {turn.action === "order" && <p><strong>เลขออเดอร์ {result.order_no}</strong> · ยังไม่ชำระเงิน</p>}
    </>
  );
}

function TurnTrace({ turn }: { turn: Turn }) {
  const record = turn.order_record;
  return (
    <details className="mt-2 border-t border-stone-300 pt-2 text-sm">
      <summary className="cursor-pointer font-medium">ดูหลักฐานจาก API และฐานข้อมูล</summary>
      <dl className="mt-2 grid gap-1">
        <dt>ข้อความที่บันทึกใน system.ai_shop_turns</dt>
        <dd className="font-mono">{turn.id}</dd>
        <dt>เวลาที่บันทึก</dt>
        <dd><time dateTime={turn.created_at}>{new Date(turn.created_at).toLocaleString("th-TH", { timeZone: "Asia/Bangkok" })}</time></dd>
        {turn.quote_id && <><dt>รายการขอราคาที่ใช้</dt><dd className="font-mono">{turn.quote_id}</dd></>}
      </dl>
      {record && (
        <div className="mt-3 space-y-2">
          <p>public.orders · <code>{record.order_id}</code> · {record.status}</p>
          {record.items.map((item) => (
            <div key={item.order_item_id} className="space-y-1">
              <p>public.order_items · <code>{item.order_item_id}</code></p>
              <p>รหัสสินค้า <code>{item.listing_id}</code></p>
              <p>{item.quantity} {item.unit} × {baht.format(item.unit_price)} = {baht.format(item.line_total)}</p>
              {item.reservation && <p>public.stock_reservations · {item.reservation.status} {item.reservation.quantity} {item.unit} · <code>{item.reservation.id}</code></p>}
              {item.stock && <p>public.inventory_stocks ปัจจุบัน · ในคลัง {item.stock.on_hand} · จอง {item.stock.reserved} · พร้อมขาย {item.stock.available}</p>}
            </div>
          ))}
        </div>
      )}
      <p className="mb-1 mt-3 font-medium">ผลตอบกลับที่บันทึกตอนเรียก API</p>
      <pre className="max-w-full overflow-auto whitespace-pre-wrap rounded-md bg-white p-2 text-xs">{JSON.stringify(turn.result, null, 2)}</pre>
    </details>
  );
}

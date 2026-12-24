"""Фраза «Один слой — и утепление, и уклон для воды» вырезана (заказчик: уклон не нужен): кадры 269…361 старой разметки."""
C0, C1 = 269, 362; A, B = C0 / 30, C1 / 30; D = B - A; TOTAL = 1650 - (C1 - C0)
def new(f): return f if f < C0 else None if f < C1 else f - (C1 - C0)      # старый кадр -> новый
def nt(t): return t if t < A else max(A, t - D)                            # старое время -> новое
def ot(t): return t if t < A else t + D                                    # новое -> старое

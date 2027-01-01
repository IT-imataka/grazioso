// こちらはinterfaceで定義する記法の練習

// いらん これらがあると、状態を共有しないReactは別の状態として扱ってしまう
// import { useReservables } from '../hooks/useReservables';
// import useReservations from '../hooks/useReservations';
import ModalShell from './ModalShell';
import type { Reservable } from '../api/reservationApi';
import { useState } from 'react';

interface Props {
  // 新規予約でも使いまわすためにpropsを汎用化
  reservable: Reservable[];
  selectedRevId: number | null;
  // setSelectedRevId: (id: number | null) => void;
  isOpen: boolean;
  onSave: (name: string, type: "MAN" | "WOMAN") => void;
  onClose: () => void;
  // onSet: (num: number) => void;
  // もらうpropsの名前は知らなくてよい
  title: string;
  saveTitle?: string;
  changeTitle?: string;
}

const ReservableModal = ({
  reservable,
  selectedRevId,
  // setSelectedRevId,
  isOpen, onSave, onClose,
  title, saveTitle = "", changeTitle = "" }: Props) => {
	const target = reservable.find(f => f.id === selectedRevId );
  // 呼び出すために使っていたこれらも不要 後学のために残す
  // const { reservables } = useReservables();
  // const { selectedRevId, setSelectedRevId } = useReservations();
  const [name, setName] = useState<string>(target ? target.name : "");
  const [sex, setSex] = useState<"MAN" | "WOMAN">(target ? target.sex : "MAN");

  return (
		<ModalShell 
		 isOpen={isOpen}
		 onClose={onClose}
		 title={title}>
        <div className='mb-6'>
          <label htmlFor="" className='block text-xs font-medium text-slate-600 uppercase mb-2 mb-1'>{changeTitle}</label>
          {selectedRevId === null ? (
            <div className="flex gap-4 mb-4">
              <input
                type="text"
                className="w-full px-4 py-2 rounded-xl bg-white/50 border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#2A1D17]/50 focus:border-[#2A1D17] text-slate-700 font-medium transition-all cursor-pointer"
                placeholder="お客様のお名前を入力"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
              <select
                className="w-full px-4 py-2 rounded-xl bg-white/50 border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#2A1D17]/50 focus:border-[#2A1D17] text-slate-700 font-medium transition-all cursor-pointer"
                value={sex}
                onChange={(e) => setSex(e.target.value as "MAN" | "WOMAN")}
              >
                <option value="MAN">男性</option>
                <option value="WOMAN">女性</option>
              </select>
            </div>
          ) : (
            <div className="flex gap-4 mb-4">
              <input
                type="text"
                className="w-full px-4 py-2 rounded-xl bg-white/50 border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-400/50 focus:border-blue-500 text-slate-700 font-medium transition-all cursor-pointer"
                placeholder="名前を変更してください"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
              <select name="" id=""
                value={sex}
                onChange={(e) => setSex(e.target.value as "MAN" | "WOMAN")}
                className='w-full px-4 py-2 rounded-xl bg-white/50 border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-400/50 focus:border-blue-500 text-slate-700 font-medium transition-all cursor-pointer'>
                <option value="">選択してください</option>
                <option value="MAN">男性</option>
                <option value="WOMAN">女性</option>
              </select>
            </div>
          )}
        </div>

        {/* ボタンエリア */}
        <div className="flex justify-end gap-3 pt-2">
          {/* キャンセルボタンは上の×で代用できるため、ここは保存ボタンを強調 */}
          <button
            onClick={() => onSave(name, sex)}
            className="w-full py-3 bg-[#D5BA7A] hover:bg-[#2A1D17] text-[#2A1D17] hover:text-white font-bold rounded-xl shadow-lg shadow-[#2A1D17]/30 transition-all cursor-pointer"
          >
            {saveTitle}
          </button>
        </div>
    </ModalShell>
  )
};

export default ReservableModal;
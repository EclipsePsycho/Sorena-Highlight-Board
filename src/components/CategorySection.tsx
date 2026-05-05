import React from 'react';
import { User, Category, Highlight, CategoryColor } from '../types';
import HighlightCard from './HighlightCard';
import { Plus, Trash2 } from 'lucide-react';
import { toPersianDigits } from '../utils/jalali';
import { db } from '../lib/firebase';
import { doc, deleteDoc } from 'firebase/firestore';

interface CategorySectionProps {
  key?: React.Key;
  category: Category;
  highlights: Highlight[];
  user: User;
  allUsers: User[];
  onAdd: () => void;
}

const colorMap = {
  [CategoryColor.Green]: 'bg-soft-green',
  [CategoryColor.Orange]: 'bg-soft-orange',
  [CategoryColor.Blue]: 'bg-soft-blue',
  [CategoryColor.Black]: 'bg-warm-ink',
};

export default function CategorySection({ category, highlights, user, allUsers, onAdd }: CategorySectionProps) {
  const [showConfirmDelete, setShowConfirmDelete] = React.useState(false);
  const isMaster = user.employeeId.toLowerCase() === 'admin.sorena';

  const handleDeleteCategory = async () => {
    if (highlights.length > 0) {
      alert('ابتدا باید تمام هایلایت‌های این دسته‌بندی را حذف کنید.');
      setShowConfirmDelete(false);
      return;
    }
    await deleteDoc(doc(db, 'categories', category.id));
  };

  return (
    <section className="animate-fade-in-scale">
      <div className="flex items-center gap-3 mb-8 px-2">
        <div className={`w-3 h-3 rounded-full ${colorMap[category.color]} shadow-sm`} />
        <h3 className="font-bold text-editorial-ink text-lg">
          {category.name} 
          <span className="text-xs text-editorial-muted mr-1">({toPersianDigits(highlights.length)})</span>
        </h3>
        
        <div className="mr-auto flex items-center gap-3">
          {user.isAdmin && (
            <button 
              onClick={onAdd}
              className="text-xs font-black text-warm-ink/60 hover:text-warm-ink bg-warm-bg/50 px-3 py-1.5 rounded-xl transition-all flex items-center gap-1.5 border border-warm-divider/50"
            >
              <Plus className="w-4 h-4" />
              <span>افزودن هایلایت</span>
            </button>
          )}

          {isMaster && (
            <div className="flex items-center gap-2">
              {!showConfirmDelete ? (
                <button 
                  onClick={() => setShowConfirmDelete(true)}
                  className="p-1.5 text-red-300 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all"
                  title="حذف دسته‌بندی"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              ) : (
                <div className="flex items-center gap-2 animate-in fade-in slide-in-from-right-2 bg-red-50 p-1 rounded-xl border border-red-100">
                  <span className="text-[10px] font-black text-red-600 px-2">حذف؟</span>
                  <button 
                    onClick={handleDeleteCategory}
                    className="px-2 py-1 bg-red-500 text-white text-[9px] font-black rounded-lg hover:bg-red-600"
                  >
                    تایید
                  </button>
                  <button 
                    onClick={() => setShowConfirmDelete(false)}
                    className="px-2 py-1 text-[9px] font-bold text-warm-muted hover:text-warm-ink"
                  >
                    لغو
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 auto-rows-max">
        {highlights.map((h, idx) => (
          <HighlightCard 
            key={h.id} 
            highlight={h} 
            user={user}
            allUsers={allUsers}
            categoryColor={category.color}
            style={{ transform: `rotate(${idx % 2 === 0 ? '-0.5deg' : '0.4deg'})` }}
          />
        ))}
      </div>
    </section>
  );
}

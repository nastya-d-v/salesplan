import React from 'react';
import { cn } from '@/lib/utils';

interface DialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  children: React.ReactNode;
  theme?: string;
}

const Dialog: React.FC<DialogProps> = ({ open, onOpenChange, children, theme = 'blue' }) => {
  React.useEffect(() => {
    if (open) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
  }, [open]);

  const themeGradients: Record<string, string> = {
    'blue': 'from-blue-50 to-white border-blue-300',
    'green': 'from-green-50 to-white border-green-300',
    'purple': 'from-purple-50 to-white border-purple-300',
    'orange': 'from-orange-50 to-white border-orange-300',
    'red': 'from-red-50 to-white border-red-300',
    'pink': 'from-pink-50 to-white border-pink-300',
    'teal': 'from-teal-50 to-white border-teal-300',
    'indigo': 'from-indigo-50 to-white border-indigo-300',
  };

  const dialogGradient = themeGradients[theme] || themeGradients['blue'];

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50">
      <div
        className="fixed inset-0 z-40 bg-black/50"
        onClick={() => onOpenChange(false)}
      />
      <div
        className={`fixed left-1/2 top-1/2 z-50 w-full max-w-lg -translate-x-1/2 -translate-y-1/2 bg-gradient-to-b ${dialogGradient} shadow-lg rounded-lg max-h-[90vh] flex flex-col border`}
        onClick={(e) => e.stopPropagation()}
      >

        <div className="overflow-y-auto scrollbar-hide flex-1" style={{
          scrollbarWidth: 'none',
          msOverflowStyle: 'none'
        }}>
          {children}
        </div>
      </div>
    </div>
  );
};

const DialogContent = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div ref={ref} className={cn('outline-none', className)} {...props} />
));
DialogContent.displayName = 'DialogContent';

const DialogHeader = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement> & { themeColor?: string }
>(({ className, themeColor, ...props }, ref) => {
  const themeBorderColors: Record<string, string> = {
    'blue': 'border-blue-200',
    'green': 'border-green-200',
    'purple': 'border-purple-200',
    'orange': 'border-orange-200',
    'red': 'border-red-200',
    'pink': 'border-pink-200',
    'teal': 'border-teal-200',
    'indigo': 'border-indigo-200',
  };
  
  const borderColor = themeBorderColors[themeColor || 'blue'] || 'border-gray-200';
  
  return (
    <div ref={ref} className={cn(`flex flex-col space-y-1.5 border-b ${borderColor} p-6`, className)} {...props} />
  );
});
DialogHeader.displayName = 'DialogHeader';

const DialogFooter = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement> & { themeColor?: string }
>(({ className, themeColor, ...props }, ref) => {
  const themeBorderColors: Record<string, string> = {
    'blue': 'border-blue-200',
    'green': 'border-green-200',
    'purple': 'border-purple-200',
    'orange': 'border-orange-200',
    'red': 'border-red-200',
    'pink': 'border-pink-200',
    'teal': 'border-teal-200',
    'indigo': 'border-indigo-200',
  };
  
  const borderColor = themeBorderColors[themeColor || 'blue'] || 'border-gray-200';
  
  return (
    <div ref={ref} className={cn(`flex flex-row-reverse gap-2 border-t ${borderColor} p-6`, className)} {...props} />
  );
});
DialogFooter.displayName = 'DialogFooter';

const DialogTitle = React.forwardRef<
  HTMLHeadingElement,
  React.HTMLAttributes<HTMLHeadingElement>
>(({ className, ...props }, ref) => (
  <h2 ref={ref} className={cn('text-lg font-semibold leading-none tracking-tight', className)} {...props} />
));
DialogTitle.displayName = 'DialogTitle';

const DialogDescription = React.forwardRef<
  HTMLParagraphElement,
  React.HTMLAttributes<HTMLParagraphElement>
>(({ className, ...props }, ref) => (
  <p ref={ref} className={cn('text-sm text-gray-500', className)} {...props} />
));
DialogDescription.displayName = 'DialogDescription';

export {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogFooter,
  DialogTitle,
  DialogDescription,
};

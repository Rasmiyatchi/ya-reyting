import toast from 'react-hot-toast';

export const notify = {
  success: (msg: string) => toast.success(msg, { duration: 3000 }),
  error: (msg: string) => toast.error(msg, { duration: 4000 }),
  loading: (msg: string) => toast.loading(msg),
  dismiss: toast.dismiss,
};

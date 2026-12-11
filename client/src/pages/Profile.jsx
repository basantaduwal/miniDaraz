import useAuth from '../hooks/useAuth';

const Profile = () => {
  const { user } = useAuth();

  return (
    <div className="page-container py-12 lg:py-16 animate-fade-in-up">
      <div className="max-w-2xl mx-auto space-y-6">
        <div className="border-b border-gray-200/80 pb-5">
          <h1 className="section-title">My Profile</h1>
        </div>

        <div className="surface-card p-6 sm:p-8 space-y-6">
          <div className="flex flex-col gap-4 border-b border-gray-100 pb-6 sm:flex-row sm:items-center sm:gap-5">
            <div className="w-16 h-16 rounded-full bg-gray-950 text-white flex items-center justify-center font-display font-bold text-2xl uppercase shrink-0">
              {user?.name?.charAt(0) || 'U'}
            </div>
            <div className="min-w-0 space-y-1">
              <h2 className="break-anywhere font-display text-2xl font-bold text-gray-950">
                {user?.name}
              </h2>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#e85d04]">
                {user?.role} Account
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="space-y-1">
              <span className="text-xs font-semibold uppercase tracking-wider text-gray-500 block">
                Email Address
              </span>
              <p className="break-anywhere font-medium text-gray-900">{user?.email}</p>
            </div>
            <div className="space-y-1">
              <span className="text-xs font-semibold uppercase tracking-wider text-gray-500 block">
                Member Since
              </span>
              <p className="font-medium text-gray-900 tabular-price">
                {user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'N/A'}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;

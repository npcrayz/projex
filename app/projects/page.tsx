import { createClient } from '@/components/supabase/server';
import { users, type IUser } from '@/lib/users';
import { AccountDetails } from './AccountDetails';
import { Projects } from './Projects';
import { redirect } from 'next/navigation';
import { projects } from '@/utils/projects';

export default async function ProjectsPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  const userData = await users.getUser(user.id, supabase);
  console.log('userData:', userData);
  if (!userData) redirect('/login');

  const userProjects = await projects.getUserProjects(user.id, supabase);
  console.log('userProjects:', JSON.stringify(userProjects));

  return (
    <div className="w-[90%] flex flex-col md:flex-row mx-auto p-8 gap-4">
      <div className="w-full md:w-72">
        <AccountDetails initialData={userData} />
      </div>
      <div className="flex-1">
        <Projects initialProjects={userProjects} />
      </div>
    </div>
  );
}
// AdminLogin.jsx
import React, { useState } from 'react';
import { auth, db } from '@/lib/firebase';
import { getDoc, doc } from 'firebase/firestore';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Sun, Moon } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';


//Create an admin user if it doesn't exist
const createAdminUser = async () => {
  try {
    // Create user in Firebase Auth
    const userCredential = await createUserWithEmailAndPassword(
      auth,
      'admin@gmail.com',
      'admin123'
    );

    // Add admin flag to Firestore
    await setDoc(doc(db, 'users', userCredential.user.uid), {
      email: 'admin@gmail.com',
      name: 'Admin name',
      isAdmin: true,
      createdAt: new Date()
    });

    console.log('Admin user created successfully');
  } catch (error) {
    console.error('Error creating admin user:', error);
  }
};



const AdminLogin = () => {
  const [loginForm, setLoginForm] = useState({ email: '', password: '' });
  const [isDarkMode, setIsDarkMode] = useState(false);
  const navigate = useNavigate();

 const handleLogin = async (e) => {
  e.preventDefault();
  try {
    const userCredential = await signInWithEmailAndPassword(auth, loginForm.email, loginForm.password);
    const userDoc = await getDoc(doc(db, 'users', userCredential.user.uid));

    if (userDoc.exists() && userDoc.data().isAdmin === true) {
      toast.success("Welcome, Admin!");
      navigate('/admin');
    } else {
      await auth.signOut();
      toast.error("You don't have admin privileges.");
    }
  } catch (error) {
    toast.error("Login failed: " + error.message);
  }
};

  return (
    <div className={`min-h-screen flex items-center justify-center p-4 ${isDarkMode ? 'dark bg-gray-900' : 'bg-gray-50'}`}>
      <Card className="w-full max-w-md">
        <CardHeader className="space-y-1">
          <div className="flex items-center justify-between">
            <CardTitle className="text-2xl font-bold">Admin Login</CardTitle>
            <Button variant="ghost" size="icon" onClick={() => setIsDarkMode(!isDarkMode)}>
              {isDarkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </Button>
          </div>
          <CardDescription>Enter your credentials to access the admin dashboard</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={loginForm.email}
                onChange={(e) => setLoginForm({ ...loginForm, email: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                value={loginForm.password}
                onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
              />
            </div>
            <Button onClick={handleLogin} className="w-full">Sign In</Button>
          </div>
          <div className="mt-4 text-sm text-center text-white">
            Demo: admin@example.com / admin123
          </div>

        </CardContent>
      </Card>
    </div>
  );
};

export default AdminLogin;

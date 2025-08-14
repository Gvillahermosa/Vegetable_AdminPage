import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, } from '@/components/ui/dropdown-menu';
import { Users, MessageSquare, FileText, BarChart3, Moon, Sun, LogOut, MoreHorizontal,Eye,Trash2,UserCheck,UserX,
TrendingUp, Activity, Star } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell } from 'recharts';
import { db, auth  } from '@/lib/firebase';
import { collection, doc, setDoc, where, getDoc, onSnapshot, query, orderBy, deleteDoc,getDocs} from 'firebase/firestore';
import { createUserWithEmailAndPassword, onAuthStateChanged, signInWithEmailAndPassword } from 'firebase/auth';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter  } from "@/components/ui/dialog"
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { format } from "date-fns";


const AdminDashboard = () => {

const [openDialog, setOpenDialog] = useState(false);
const [selectedMessage, setSelectedMessage] = useState("");
const [selectedSender, setSelectedSender] = useState("");
const [showDeleteDialog, setShowDeleteDialog] = useState(false);
const [feedbackToDelete, setFeedbackToDelete] = useState(null);
const [showUserDeleteDialog, setShowUserDeleteDialog] = useState(false);
const [userToDelete, setUserToDelete] = useState(null);
const [showPostDeleteDialog, setShowPostDeleteDialog] = useState(false);
const [postToDelete, setPostToDelete] = useState(null);
const [showPostDialog, setShowPostDialog] = useState(false);
const [selectedPost, setSelectedPost] = useState(null);

const navigate = useNavigate();


  useEffect(() => {
  // USERS
  const unsubUsers = onSnapshot(
  query(collection(db, 'users'), orderBy('createdAt', 'desc')),
  snap => setUsers(
    snap.docs.map(d => ({
      id: d.id,
      ...d.data(),
      birthdate: d.data().birthdate?.toDate?.() || null,
      createdAt: d.data().createdAt?.toDate?.() || null,
      updatedAt: d.data().updatedAt?.toDate?.() || null,
      lastTokenUpdate: d.data().lastTokenUpdate?.toDate?.() || null,
      joinDate: d.data().createdAt?.toDate?.().toLocaleDateString() || '—',
    })),
  ),
  console.error,
);

const feedbackQuery = query(
  collection(db, 'feedbackMessages'),
  orderBy('timestamp', 'desc') // Sort by latest first
);
//Feedback
const unsubFeedback = onSnapshot(
  feedbackQuery,
  (snap) => {
    setFeedbacks(
      snap.docs.map(doc => {
        const data = doc.data();
        return {
          id: doc.id,
          ...data,
          date: data.timestamp?.toDate().toLocaleDateString() || 'No date'
        };
      })
    );
  },
  console.error
);


  // POSTS
  const unsubPosts = onSnapshot(
  query(collection(db, 'community_posts'), orderBy('timestamp', 'desc')),
  (snap) => {
    setPosts(
      snap.docs.map(doc => {
        const data = doc.data();
        return {
          id: doc.id,
          ...data,
          date: data.timestamp?.toDate().toLocaleDateString() || 'No date'
        };
      })
    );
  },
  console.error
);


  // Clean up listeners when component unmounts
  return () => {
    unsubUsers();
    unsubFeedback();
    unsubPosts();
  };
}, []);
  const [isLoggedIn, setIsLoggedIn] = useState(true);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');
  const [engagementData, setEngagementData] = useState([]);
  const [users,     setUsers]     = useState([]);
  const [feedbacks, setFeedbacks] = useState([]);
  const [posts,     setPosts]     = useState([]);


 const [userGrowthData, setUserGrowthData] = useState([]);
 const currentYear = new Date().getFullYear();
 const years = Array.from({ length: 5 }, (_, i) => currentYear - i);
 const [selectedYear, setSelectedYear] = useState(currentYear);

useEffect(() => {
  const fetchUserGrowth = async () => {
    try {
      const snapshot = await getDocs(collection(db, "users"));
      const monthlyCounts = {};

      snapshot.forEach((doc) => {
        const user = doc.data();
        const createdAt = user.createdAt?.toDate();

        if (createdAt && createdAt.getFullYear() === selectedYear) {
          const month = format(createdAt, "MMM"); // Jan, Feb, etc.
          monthlyCounts[month] = (monthlyCounts[month] || 0) + 1;
        }
      });

      const monthOrder = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
      const data = monthOrder.map((month) => ({
        month,
        users: monthlyCounts[month] || 0,
      }));

      setUserGrowthData(data);
    } catch (error) {
      console.error("Failed to fetch user growth data:", error);
    }
  };

  fetchUserGrowth();
}, [selectedYear]);


  useEffect(() => {
  const fetchData = async () => {
    try {
      const usersSnap = await getDocs(collection(db, 'users'));
      const feedbackSnap = await getDocs(collection(db, 'feedbackMessages'));
      const postsSnap = await getDocs(collection(db, 'community_posts'));

      const usersCount = usersSnap.size;
      const feedbackCount = feedbackSnap.size;
      const postsCount = postsSnap.size;

      setEngagementData([
        { name: 'Users', value: usersCount, color: '#3b82f6' },
        { name: 'Feedbacks', value: feedbackCount, color: '#10b981' },
        { name: 'Posts', value: postsCount, color: '#f59e0b' },
      ]);
    } catch (error) {
      console.error('Error fetching Firestore data:', error);
    }
  };

  fetchData();
}, []);


const handleLogout = async () => {
  try {
    await auth.signOut();
    setIsLoggedIn(false);
    navigate('/admin/login'); // ✅ Redirect to login page
  } catch (error) {
    console.error('Error logging out:', error);
  }
};


  const toggleTheme   = () => setIsDarkMode(!isDarkMode);

  /* CustomTable left unchanged … */
  const CustomTable = ({ headers, data, renderRow }) => (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse">
        <thead>
          <tr className="border-b border-gray-200 dark:border-gray-700">
            {headers.map((h, i) => (
              <th key={i} className="text-left p-4 font-medium">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((item, i) => (
            <tr key={item.id || i}
                className="border-b border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800/50">
              {renderRow(item)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );

 const [engagementRate, setEngagementRate] = useState(null);
const [changeRate, setChangeRate] = useState(null);

useEffect(() => {
  const calculateEngagementRate = async () => {
    try {
      const usersSnap = await getDocs(collection(db, "users"));
      const feedbackSnap = await getDocs(collection(db, "feedbackMessages"));
      const postsSnap = await getDocs(collection(db, "community_posts"));

      const totalUsers = usersSnap.size;

      const engagedUserIds = new Set();

      // Add feedback userIds
      feedbackSnap.forEach(doc => {
        const data = doc.data();
        if (data.uid) engagedUserIds.add(data.userId);
      });

      // Add post userIds
      postsSnap.forEach(doc => {
        const data = doc.data();
        if (data.userId) engagedUserIds.add(data.userId);
      });

      const totalEngagedUsers = engagedUserIds.size;
      const rate = totalUsers > 0 ? (totalEngagedUsers / totalUsers) * 100 : 0;

      setEngagementRate(rate.toFixed(1));
      setChangeRate("+5%"); // Or replace with logic comparing to previous month
    } catch (error) {
      console.error("Error calculating engagement rate:", error);
    }
  };

  calculateEngagementRate();
}, []);


  return (
    <div className={`min-h-screen ${isDarkMode ? 'dark bg-gray-900' : 'bg-gray-50'} transition-colors duration-200`}>
      {/* Header */}
      <header className="bg-white dark:bg-gray-800 shadow-sm border-b border-gray-200 dark:border-gray-700">
        <div className="flex items-center justify-between px-6 py-4">
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                <BarChart3 className="h-5 w-5 text-white" />
              </div>
              <h1 className="text-xl font-semibold text-gray-900 dark:text-white">Admin Dashboard</h1>
            </div>
          </div>
          <div className="flex items-center space-x-4">
            <Button variant="ghost" size="icon" onClick={toggleTheme}>
              {isDarkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </Button>
            <Button variant="ghost" size="icon" onClick={handleLogout}>
              <LogOut className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </header>

      <div className="flex">
        {/* Sidebar */}
        <aside className="w-64 bg-white dark:bg-gray-800 shadow-sm border-r border-gray-200 dark:border-gray-700 min-h-screen">
          <nav className="p-4">
            <Tabs value={activeTab} onValueChange={setActiveTab} orientation="vertical">
              <TabsList className="grid w-full grid-cols-1 gap-2 h-auto bg-transparent">
                <TabsTrigger
                  value="overview"
                  className="w-full justify-start data-[state=active]:bg-blue-100 dark:data-[state=active]:bg-blue-900"
                >
                  <BarChart3 className="h-4 w-4 mr-2" />
                  Overview
                </TabsTrigger>
                <TabsTrigger
                  value="users"
                  className="w-full justify-start data-[state=active]:bg-blue-100 dark:data-[state=active]:bg-blue-900"
                >
                  <Users className="h-4 w-4 mr-2" />
                  Users
                </TabsTrigger>
                <TabsTrigger
                  value="feedback"
                  className="w-full justify-start data-[state=active]:bg-blue-100 dark:data-[state=active]:bg-blue-900"
                >
                  <MessageSquare className="h-4 w-4 mr-2" />
                  Feedback
                </TabsTrigger>
                <TabsTrigger
                  value="posts"
                  className="w-full justify-start data-[state=active]:bg-blue-100 dark:data-[state=active]:bg-blue-900"
                >
                  <FileText className="h-4 w-4 mr-2" />
                  Posts
                </TabsTrigger>
              </TabsList>
            </Tabs>
          </nav>
        </aside>

        {/* Main Content */}
        <main className="flex-1 p-6">
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            {/* Overview Tab */}
            <TabsContent value="overview" className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Total Users</CardTitle>
                    <Users className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-4xl font-bold">{users.length}</div>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Feedback Messages</CardTitle>
                    <MessageSquare className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-4xl font-bold">{feedbacks.length}</div>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Community Posts</CardTitle>
                    <FileText className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-4xl font-bold">{posts.length}</div>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Engagement Rate</CardTitle>
                    <TrendingUp className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-4xl font-bold">
          {engagementRate !== null ? `${engagementRate}%` : "Loading..."}
        </div>
                  </CardContent>
                </Card>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <div className="flex items-center justify-between w-full">
                        <CardTitle className="text-lg font-semibold">
                        User Growth ({selectedYear})
                        </CardTitle>
                        <select
                        value={selectedYear}
                        onChange={(e) => setSelectedYear(parseInt(e.target.value))}
                        className="border px-2 py-1 rounded text-sm"
                        >
                        {years.map((year) => (
                            <option key={year} value={year}>{year}</option>
                        ))}
                        </select>
                    </div>
                    </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={300}>
                      <LineChart data={userGrowthData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="month" />
                        <YAxis />
                        <Tooltip />
                        <Line type="monotone" dataKey="users" stroke="#3b82f6" strokeWidth={2} />
                      </LineChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Platform Engagement Distribution</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={300}>
                      <PieChart >
                        <Pie
                          data={engagementData}
                          cx="50%"
                          cy="50%"
                          outerRadius={80}
                          fill="#8884d8"
                          dataKey="value"
                          label
                        >
                          {engagementData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            {/* Users Tab */}
            <TabsContent value="users" className="space-y-6">
            <Card>
                <CardHeader>
                <CardTitle>User Management</CardTitle>
                <CardDescription>Manage and monitor all registered users</CardDescription>
                </CardHeader>
                <CardContent>
                    <Dialog open={showUserDeleteDialog} onOpenChange={setShowUserDeleteDialog}>
            <DialogContent>
                <DialogHeader>
                <DialogTitle>Delete User</DialogTitle>
                </DialogHeader>
                <p>Are you sure you want to delete this user from the database?</p>
                <DialogFooter className="flex justify-end gap-2 pt-4">
                <Button variant="ghost" onClick={() => setShowUserDeleteDialog(false)}>
                    Cancel
                </Button>
                <Button
                    variant="destructive"
                    onClick={async () => {
                    if (userToDelete) {
                        try {
                        await deleteDoc(doc(db, "users", userToDelete.id));
                        setUsers(prev => prev.filter(u => u.id !== userToDelete.id));
                        setShowUserDeleteDialog(false);
                        toast.success("User successfully deleted");
                        } catch (error) {
                        console.error("Failed to delete user:", error);
                        toast.error("Failed to delete user");
                        }
                    }
                    }}
                >
                    Delete
                </Button>
                </DialogFooter>
            </DialogContent>
            </Dialog>

      <CustomTable
        headers={['Name', 'Email', 'Gender', 'Verified', 'Join Date', 'Actions']}
        data={users}
        renderRow={(user) => (
          <>
            <td className="p-4 font-medium">{user.name || '—'}</td>
            <td className="p-4">{user.email}</td>
            <td className="p-4">{user.gender || '—'}</td>
            <td className="p-4">
              <Badge className={user.emailVerified
                ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300'
                : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300'
              }>
                {user.emailVerified ? 'Verified' : 'Unverified'}
              </Badge>
            </td>
            <td className="p-4">{user.joinDate}</td>
            <td className="p-4">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="h-8 w-8 p-0">
                    <MoreHorizontal className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem
                    className="text-red-600 cursor-pointer"
                    onClick={() => {
                        setUserToDelete(user); // pass the selected user object
                        setShowUserDeleteDialog(true); // open dialog
                    }}
                    >
                    <Trash2 className="mr-2 h-4 w-4" />
                    Delete
                    </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </td>
          </>
        )}
      />
    </CardContent>
  </Card>
</TabsContent>

            {/* Feedback Tab */}
            <TabsContent value="feedback" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Feedback Messages</CardTitle>
                  <CardDescription>Review and manage user feedback</CardDescription>
                </CardHeader>
                <CardContent>

                    <Dialog open={openDialog} onOpenChange={setOpenDialog}>
                    <DialogContent>
                        <DialogHeader>
                        <DialogTitle>Full Feedback Message</DialogTitle>
                        <DialogDescription>From: {selectedSender}</DialogDescription>
                        </DialogHeader>

                        {/* Scrollable message area */}
                        <div className="max-h-[500px] overflow-y-auto whitespace-pre-wrap p-2 rounded">
                        {selectedMessage}
                        </div>
                    </DialogContent>
                    </Dialog>
                    <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
                    <DialogContent>
                        <DialogHeader>
                        <DialogTitle>Delete Feedback</DialogTitle>
                        </DialogHeader>
                        <p>Are you sure you want to delete this feedback message?</p>
                        <DialogFooter className="flex justify-end gap-2 pt-4">
                        <Button variant="ghost" onClick={() => setShowDeleteDialog(false)}>
                            Cancel
                        </Button>
                        <Button
                            variant="destructive"
                            onClick={async () => {
                            if (feedbackToDelete) {
                                try {
                                await deleteDoc(doc(db, "feedbackMessages", feedbackToDelete.id));
                                setFeedbacks(prev => prev.filter(f => f.id !== feedbackToDelete.id));
                                setShowDeleteDialog(false);
                                toast.success("Feedback successfully deleted");
                                } catch (error) {
                                console.error("Failed to delete:", error);
                                toast.error("Failed to delete feedback");
                                }
                            }
                            }}
                        >
                            Delete
                        </Button>
                        </DialogFooter>
                    </DialogContent>
                    </Dialog>
                  <CustomTable
                    headers={['User', 'Message',  'Date', 'Actions']}
                    data={feedbacks}
                    renderRow={(feedback) => (
                      <>
                        <td className="p-4 font-medium">{feedback.email}</td>
                        <td className="p-4 max-w-xs truncate">{feedback.message}</td>
                        <td className="p-4">{feedback.date}</td>
                        <td className="p-4">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" className="h-8 w-8 p-0">
                                <MoreHorizontal className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem className="cursor-pointer"
                                onClick={() => {
                                    setSelectedSender(feedback.email);
                                    setSelectedMessage(feedback.message);
                                    setOpenDialog(true);
                                }}
                                >
                                <Eye className="mr-2 h-4 w-4" />
                                View Full Message
                                </DropdownMenuItem>
                              <DropdownMenuItem
                                className="text-red-600 cursor-pointer"
                                onClick={() => {
                                    setFeedbackToDelete(feedback);
                                    setShowDeleteDialog(true);
                                }}
                                >
                                <Trash2 className="mr-2 h-4 w-4" />
                                Delete
                                </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </td>
                      </>
                    )}
                  />
                </CardContent>
              </Card>
            </TabsContent>

            {/* Posts Tab */}
            <TabsContent value="posts" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Community Posts</CardTitle>
                  <CardDescription>Manage community posts and content</CardDescription>
                </CardHeader>
                <CardContent>
                    <Dialog open={showPostDeleteDialog} onOpenChange={setShowPostDeleteDialog}>
                    <DialogContent>
                        <DialogHeader>
                        <DialogTitle>Delete Post</DialogTitle>
                        </DialogHeader>
                        <p>Are you sure you want to delete this post? This action cannot be undone.</p>
                        <DialogFooter className="flex justify-end gap-2 pt-4">
                        <Button variant="ghost" onClick={() => setShowDeleteDialog(false)}>
                            Cancel
                        </Button>
                        <Button
                            variant="destructive"
                            onClick={async () => {
                            if (postToDelete) {
                                try {
                                await deleteDoc(doc(db, "community_posts", postToDelete.id));
                                setPosts(prev => prev.filter(p => p.id !== postToDelete.id)); // optional UI update
                                setShowDeleteDialog(false);
                                toast.success("Post successfully deleted");
                                } catch (error) {
                                console.error("Failed to delete:", error);
                                toast.error("Failed to delete post");
                                }
                            }
                            }}
                        >
                            Delete
                        </Button>
                        </DialogFooter>
                    </DialogContent>
                    </Dialog>

                    <Dialog open={showPostDialog} onOpenChange={setShowPostDialog}>
                    <DialogContent className="max-w-2xl max-h-[95vh] overflow-y-auto">
                        <DialogHeader>
                        <DialogTitle>Post Details</DialogTitle>
                        </DialogHeader>

                        {selectedPost && (
                        <div className="space-y-4">
                            <p><strong>Author:</strong> {selectedPost.userName}</p>
                            <p><strong>Title:</strong> {selectedPost.question}</p>
                            <p><strong>Description:</strong> {selectedPost.description}</p>
                            {selectedPost.images ? (
                            <img
                                src={`data:image/jpeg;base64,${selectedPost.images}`}
                                alt="No image attached."
                                className="w-full rounded-xl max-h-61 object-cover border"
                            />
                            ) : (
                            <p className="italic text-sm text-muted-foreground">No image attached.</p>
                            )}
                            <div className="flex gap-6 pt-2">
                            <p>👍 Likes: {selectedPost.likes || 0}</p>
                            <p>👎 Dislikes: {selectedPost.dislikes || 0}</p>
                            </div>
                        </div>
                        )}

                        <DialogFooter className="pt-4">
                        <Button variant="ghost" onClick={() => setShowPostDialog(false)}>
                            Close
                        </Button>
                        </DialogFooter>
                    </DialogContent>
                    </Dialog>
                  <CustomTable
                    headers={['Author', 'Title', 'Description', 'Likes', 'Date', 'Actions']}
                    data={posts}
                    renderRow={(post) => (
                      <>
                        <td className="p-4 font-medium max-w-xs truncate">{post.userName}</td>
                        <td className="p-4">{post.question}</td>
                        <td className="p-4">{post.description}</td>
                        <td className="p-4">{post.likes || 0}</td>
                        <td className="p-4">{post.date}</td>
                        <td className="p-4">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" className="h-8 w-8 p-0">
                                <MoreHorizontal className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem className="cursor-pointer"
                              onClick={() => {
                                                setSelectedPost(post);
                                                setShowPostDialog(true);
                                            }}>
                                <Eye className="mr-2 h-4 w-4" />
                                View Post
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                className="text-red-600 cursor-pointer"
                                onClick={() => {
                                    setPostToDelete(post);
                                    setShowPostDeleteDialog(true);
                                }}
                                >
                                <Trash2 className="mr-2 h-4 w-4" />
                                Delete
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </td>
                      </>
                    )}
                  />
                </CardContent>
              </Card>
            </TabsContent>


          </Tabs>
        </main>
      </div>
    </div>
  );
};

export default AdminDashboard;

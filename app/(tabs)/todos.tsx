import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { Colors } from '@/constants/theme';
import { useAuth } from '@/contexts/auth-context';
import { useColorScheme } from '@/hooks/use-color-scheme';
import {
    addDoc,
    collection,
    deleteDoc,
    doc,
    getFirestore,
    onSnapshot,
    query,
    serverTimestamp,
    updateDoc,
    where
} from '@react-native-firebase/firestore';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

interface Todo {
    id: string;
    text: string;
    completed: boolean;
    createdAt: Date;
}

// Get Firestore instance
const db = getFirestore();

export default function TodosScreen() {
    const { user, loading: authLoading, signInAnonymously } = useAuth();
    const [todos, setTodos] = useState<Todo[]>([]);
    const [newTodoText, setNewTodoText] = useState('');
    const [loading, setLoading] = useState(false);
    const colorScheme = useColorScheme();

    useEffect(() => {
        if (!user) return;

        const todosRef = collection(db, 'todos');
        const q = query(
            todosRef,
            where('userId', '==', user.uid),

        );

        const unsubscribe = onSnapshot(
            q,
            (snapshot: any) => {
                if (!snapshot || !snapshot.docs) {
                    setTodos([]);
                    return;
                }
                const todosData = snapshot.docs.map((doc: any) => ({
                    id: doc.id,
                    text: doc.data().text,
                    completed: doc.data().completed,
                    createdAt: doc.data().createdAt?.toDate() || new Date(),
                }));
                setTodos(todosData);
            },
            (error: any) => {
                console.error('Error fetching todos:', error);
                setTodos([]);
            }
        );

        return () => unsubscribe();
    }, [user]);

    const addTodo = async () => {
        if (!newTodoText.trim() || !user) return;

        try {
            setLoading(true);
            const todosRef = collection(db, 'todos');
            await addDoc(todosRef, {
                text: newTodoText.trim(),
                completed: false,
                userId: user.uid,
                createdAt: serverTimestamp(),
            });
            setNewTodoText('');
        } catch (error) {
            console.error('Error adding todo:', error);
            Alert.alert('Error', 'Failed to add todo');
        } finally {
            setLoading(false);
        }
    };

    const toggleTodo = async (todoId: string, completed: boolean) => {
        try {
            const todoRef = doc(db, 'todos', todoId);
            await updateDoc(todoRef, {
                completed: !completed,
            });
        } catch (error) {
            console.error('Error updating todo:', error);
            Alert.alert('Error', 'Failed to update todo');
        }
    };

    const deleteTodo = async (todoId: string) => {
        try {
            const todoRef = doc(db, 'todos', todoId);
            await deleteDoc(todoRef);
        } catch (error) {
            console.error('Error deleting todo:', error);
            Alert.alert('Error', 'Failed to delete todo');
        }
    };

    const handleSignIn = async () => {
        try {
            setLoading(true);
            await signInAnonymously();
        } catch (error) {
            console.error('Error signing in:', error);
            Alert.alert('Error', 'Failed to sign in');
        } finally {
            setLoading(false);
        }
    };

    if (authLoading) {
        return (
            <ThemedView style={styles.centered}>
                <ActivityIndicator size="large" color={Colors[colorScheme ?? 'light'].tint} />
            </ThemedView>
        );
    }

    if (!user) {
        return (
            <ThemedView style={styles.centered}>
                <ThemedText type="title" style={styles.title}>Welcome to Todos</ThemedText>
                <ThemedText style={styles.subtitle}>Sign in anonymously to get started</ThemedText>
                <TouchableOpacity
                    style={[styles.signInButton, { backgroundColor: Colors[colorScheme ?? 'light'].tint }]}
                    onPress={handleSignIn}
                    disabled={loading}
                >
                    {loading ? (
                        <ActivityIndicator color="#fff" />
                    ) : (
                        <Text style={styles.signInButtonText}>Sign In Anonymously</Text>
                    )}
                </TouchableOpacity>
            </ThemedView>
        );
    }

    return (
        <ThemedView style={styles.container}>
            <ThemedView style={styles.header}>
                <ThemedText type="title">My Todos</ThemedText>
                <ThemedText style={styles.userInfo}>
                    Signed in as: {user.uid.substring(0, 8)}...
                </ThemedText>
            </ThemedView>

            <ThemedView style={styles.inputContainer}>
                <TextInput
                    style={[
                        styles.input,
                        {
                            color: colorScheme === 'dark' ? '#fff' : '#000',
                            backgroundColor: colorScheme === 'dark' ? '#333' : '#f0f0f0',
                        },
                    ]}
                    placeholder="Add a new todo..."
                    placeholderTextColor={colorScheme === 'dark' ? '#999' : '#666'}
                    value={newTodoText}
                    onChangeText={setNewTodoText}
                    onSubmitEditing={addTodo}
                />
                <TouchableOpacity
                    style={[styles.addButton, { backgroundColor: Colors[colorScheme ?? 'light'].tint }]}
                    onPress={addTodo}
                    disabled={loading || !newTodoText.trim()}
                >
                    {loading ? (
                        <ActivityIndicator color="#fff" size="small" />
                    ) : (
                        <IconSymbol name="plus" size={24} color="#fff" />
                    )}
                </TouchableOpacity>
            </ThemedView>

            <ScrollView style={styles.todoList}>
                {todos.length === 0 ? (
                    <ThemedView style={styles.emptyState}>
                        <ThemedText style={styles.emptyText}>No todos yet. Add one above!</ThemedText>
                    </ThemedView>
                ) : (
                    todos.map((todo) => (
                        <ThemedView key={todo.id} style={styles.todoItem}>
                            <TouchableOpacity
                                style={styles.todoContent}
                                onPress={() => toggleTodo(todo.id, todo.completed)}
                            >
                                <View
                                    style={[
                                        styles.checkbox,
                                        todo.completed && {
                                            backgroundColor: Colors[colorScheme ?? 'light'].tint,
                                        },
                                    ]}
                                >
                                    {todo.completed && <IconSymbol name="checkmark" size={16} color="#fff" />}
                                </View>
                                <ThemedText
                                    style={[
                                        styles.todoText,
                                        todo.completed && styles.completedTodoText,
                                    ]}
                                >
                                    {todo.text}
                                </ThemedText>
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={styles.deleteButton}
                                onPress={() => deleteTodo(todo.id)}
                            >
                                <IconSymbol name="trash" size={20} color="#ff3b30" />
                            </TouchableOpacity>
                        </ThemedView>
                    ))
                )}
            </ScrollView>
        </ThemedView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: 16,
    },
    centered: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
    },
    header: {
        marginBottom: 20,
        paddingTop: 20,
    },
    title: {
        marginBottom: 8,
    },
    subtitle: {
        fontSize: 16,
        marginBottom: 20,
        textAlign: 'center',
    },
    userInfo: {
        fontSize: 12,
        opacity: 0.7,
    },
    inputContainer: {
        flexDirection: 'row',
        marginBottom: 20,
        gap: 10,
    },
    input: {
        flex: 1,
        paddingHorizontal: 16,
        paddingVertical: 12,
        borderRadius: 8,
        fontSize: 16,
    },
    addButton: {
        width: 48,
        height: 48,
        borderRadius: 8,
        justifyContent: 'center',
        alignItems: 'center',
    },
    signInButton: {
        paddingHorizontal: 32,
        paddingVertical: 16,
        borderRadius: 8,
        minWidth: 200,
        alignItems: 'center',
    },
    signInButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '600',
    },
    todoList: {
        flex: 1,
    },
    todoItem: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 16,
        marginBottom: 8,
        borderRadius: 8,
        backgroundColor: 'rgba(128, 128, 128, 0.1)',
    },
    todoContent: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    checkbox: {
        width: 24,
        height: 24,
        borderRadius: 12,
        borderWidth: 2,
        borderColor: '#ccc',
        justifyContent: 'center',
        alignItems: 'center',
    },
    todoText: {
        flex: 1,
        fontSize: 16,
    },
    completedTodoText: {
        textDecorationLine: 'line-through',
        opacity: 0.5,
    },
    deleteButton: {
        padding: 8,
    },
    emptyState: {
        padding: 40,
        alignItems: 'center',
    },
    emptyText: {
        fontSize: 16,
        opacity: 0.5,
        textAlign: 'center',
    },
});

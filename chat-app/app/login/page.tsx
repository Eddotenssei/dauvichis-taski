const handleLogin = async (e: any) => {
  e.preventDefault()

  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  })

  if (error) {
    setErrorMsg(error.message)
    return
  }

  // ✅ Update profiles table to mark user online
  await supabase
    .from("profiles")
    .update({ is_online: true })
    .eq("id", data.user?.id)

  router.push("/dashboard")
}
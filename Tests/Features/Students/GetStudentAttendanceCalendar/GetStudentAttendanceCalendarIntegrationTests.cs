namespace Estud.Tests.Integration;

public partial class IntegrationTests
{
    #region Authentication

    [Test]
    public async Task Students_GetStudentAttendanceCalendar_Should_not_get_calendar_when_not_authenticated()
    {
        // Arrange
        var client = _back.GetTestsClient();

        // Act
        var result = await client.GetStudentAttendanceCalendar(year: 2026);

        // Assert
        result.ShouldBeError(HttpStatusCode.Unauthorized);
    }

    #endregion

    #region Authorization

    [Test]
    public async Task Students_GetStudentAttendanceCalendar_Should_not_get_calendar_when_user_is_not_a_student()
    {
        // Arrange
        var client = await _back.LoggedAsDirector();

        // Act
        var result = await client.GetStudentAttendanceCalendar(year: 2026);

        // Assert
        result.ShouldBeError(HttpStatusCode.Forbidden);
    }

    [Test]
    public async Task Students_GetStudentAttendanceCalendar_Should_not_get_calendar_when_user_is_a_teacher()
    {
        // Arrange
        var client = await _back.LoggedAsTeacher();

        // Act
        var result = await client.GetStudentAttendanceCalendar(year: 2026);

        // Assert
        result.ShouldBeError(HttpStatusCode.Forbidden);
    }

    #endregion

    #region Happy path

    [Test]
    public async Task Students_GetStudentAttendanceCalendar_Should_get_all_days_of_the_year()
    {
        // Arrange
        var director = await _back.LoggedAsDirector();
        var student = await director.CreateStudent(DataGen.UserName, DataGen.Email).Success();
        var client = await _back.LoginAs(student.Email);

        // Act
        var calendar = await client.GetStudentAttendanceCalendar(2026).Success();

        // Assert
        calendar.Year.Should().Be(2026);
        calendar.Total.Should().Be(365);
        calendar.Items.Should().HaveCount(365);

        // Aluno sem turmas: todo dia é sem aula
        calendar.Items.Should().AllSatisfy(i => i.Status.Should().Be(StudentDayAttendanceStatus.NoClass));

        calendar.Items.First().Date.Should().Be(new DateTime(2026, 1, 1));
        calendar.Items.Last().Date.Should().Be(new DateTime(2026, 12, 31));
    }

    [Test]
    public async Task Students_GetStudentAttendanceCalendar_Should_use_current_year_when_year_is_not_informed()
    {
        // Arrange
        var director = await _back.LoggedAsDirector();
        var student = await director.CreateStudent(DataGen.UserName, DataGen.Email).Success();
        var client = await _back.LoginAs(student.Email);

        // Act
        var calendar = await client.GetStudentAttendanceCalendar().Success();

        // Assert
        calendar.Year.Should().Be(DateTime.UtcNow.Year);
    }

    [Test]
    public async Task Students_GetStudentAttendanceCalendar_Should_reflect_presence_absence_and_undefined_days()
    {
        // Arrange
        var director = await _back.LoggedAsDirector();

        // O ano corrente não serve: no começo dele faltam aulas passadas e, no fim, aulas futuras
        var lastYear = DateTime.UtcNow.Year - 1;
        var nextYear = DateTime.UtcNow.Year + 1;
        var lastYearPeriod = await director.CreateAcademicPeriod($"{lastYear}.1").Success();
        var nextYearPeriod = await director.CreateAcademicPeriod($"{nextYear}.1").Success();

        var @class = await director.ShortcutCreateStartedClass(periodId: lastYearPeriod.Id);
        var studentId = @class.StudentIds[0];
        var futureClass = await director.ShortcutCreateStartedClass(students: [studentId], periodId: nextYearPeriod.Id);

        // Aulas do aluno (segundas-feiras do período), em ordem cronológica
        List<(int Id, DateOnly Date)> lessons;
        DateOnly futureLessonDate;
        await using (var ctx = _back.GetDbContext())
        {
            var rows = await ctx.ClassLessons.AsNoTracking()
                .Where(l => l.ClassId == @class.Id)
                .OrderBy(l => l.Number)
                .Select(l => new { l.Id, l.Date })
                .ToListAsync();
            lessons = rows.Select(r => (r.Id, r.Date)).ToList();

            futureLessonDate = await ctx.ClassLessons.AsNoTracking()
                .Where(l => l.ClassId == futureClass.Id)
                .OrderBy(l => l.Number)
                .Select(l => l.Date)
                .FirstAsync();
        }

        var presentLesson = lessons[0];
        var absentLesson = lessons[1];
        var pendingLesson = lessons[2];

        // Professor lança a frequência das duas primeiras aulas
        var teacherClient = await _back.LoginAs(@class.TeacherEmail);
        await teacherClient.CreateLessonAttendance(presentLesson.Id, [studentId]);   // presente
        await teacherClient.CreateLessonAttendance(absentLesson.Id, []);             // ausente

        var client = await _back.LoginAs(@class.StudentEmail);

        // Act
        var calendar = await client.GetStudentAttendanceCalendar(lastYear).Success();
        var nextYearCalendar = await client.GetStudentAttendanceCalendar(nextYear).Success();

        // Assert
        StudentDayAttendanceStatus StatusOf(DateOnly d) =>
            (d.Year == nextYear ? nextYearCalendar : calendar).Items.First(i => i.Date == d.ToDateTime(TimeOnly.MinValue)).Status;

        calendar.Total.Should().Be(DateTime.IsLeapYear(lastYear) ? 366 : 365);

        StatusOf(presentLesson.Date).Should().Be(StudentDayAttendanceStatus.Present);
        StatusOf(absentLesson.Date).Should().Be(StudentDayAttendanceStatus.Absent);
        StatusOf(pendingLesson.Date).Should().Be(StudentDayAttendanceStatus.Undefined);
        StatusOf(futureLessonDate).Should().Be(StudentDayAttendanceStatus.Undefined);

        // Feriado (Confraternização Universal) → sem aula
        StatusOf(new DateOnly(lastYear, 01, 01)).Should().Be(StudentDayAttendanceStatus.NoClass);

        // Domingo anterior a uma aula → sem aula
        StatusOf(presentLesson.Date.AddDays(-1)).Should().Be(StudentDayAttendanceStatus.NoClass);

        // Dia letivo (terça) em que o aluno não tem aula → sem aula
        StatusOf(presentLesson.Date.AddDays(1)).Should().Be(StudentDayAttendanceStatus.NoClass);
    }

    #endregion
}
